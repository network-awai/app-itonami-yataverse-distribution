;; Gate for deploy/import_lake_car.cljk: a CAR reaches Kubo only when its blocks
;; are exactly the selected inventory rows. Same cases as test_import_lake_car.py.
;; Run: node <release>/engine/cli.js --classpath deploy test/import_lake_car_test.cljc
(ns import-lake-car-test
  (:require [clojure.string :as str]
            [graph-head :as g]
            [import-lake-car :as i]))

(def fs (js/require "node:fs"))
(def path (js/require "node:path"))
(def nc (js/require "node:crypto"))
(def dir (.mkdtempSync fs (.join path (.tmpdir (js/require "node:os")) "import-lake-car-")))
(def failures (atom 0))
(defn check [label ok] (println (if ok "  ✓" "  ✗") label) (when-not ok (swap! failures inc)))

(defn sha [b] (-> (.createHash nc "sha256") (.update b) (.digest)))
(defn hex [s] (js/Buffer.from s "hex"))
(defn cat [& bufs] (js/Buffer.concat (clj->js bufs)))
(defn cid [data codec] (cat (hex (str "01" codec "1220")) (sha data)))
(defn text [binary] (str "b" (g/b32-encode binary)))
(defn varint [n] (loop [n n out []] (if (< n 128) (js/Buffer.from (clj->js (conj out n)))
                                        (recur (quot n 128) (conj out (+ 128 (rem n 128)))))))
(def header (hex "a265726f6f7473806776657273696f6e01"))
(defn car [blocks & [head]]
  (let [head (or head header)]
    (apply cat (varint (.-length head)) head
           (mapcat (fn [[k d]] [(varint (+ (.-length k) (.-length d))) k d]) blocks))))

(def a (js/Buffer.from (apply str (repeat 40 "alpha"))))
(def b (js/Buffer.from "beta"))
(def c (js/Buffer.from "gamma"))
(def other (js/Buffer.from "other"))
;; CIDv0, raw, and a two-byte codec: the three shapes the inventories hold.
(def v0 "QmNLgJDagPKXUg4C1vKtvETQhTxEDScNYwEhYBke5uBan8")
(def v0-of-a
  (let [alphabet "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"]
    (loop [digits (vec (array-seq (cat (hex "1220") (sha a)))) out ""]
      (if (every? zero? digits) out
          (let [[quotient remainder] (reduce (fn [[q r] d] (let [x (+ (* 256 r) d)] [(conj q (quot x 58)) (rem x 58)])) [[] 0] digits)]
            (recur quotient (str (nth alphabet remainder) out)))))))
(def rows [[v0-of-a (.-length a)] [(text (cid b "55")) (.-length b)] [(text (cid c "a902")) (.-length c)]])
(def good [[(cid a "70") a] [(cid b "55") b] [(cid c "a902") c]])
(def stranger [(cid other "55") other])

;; A stand-in for the ipfs binary: it records each command and answers like Kubo.
(def ipfs (.join path dir "ipfs"))
(def log (.join path dir "commands"))
(.writeFileSync fs ipfs
                (str "#!" (aget js/process "execPath") "\n"
                     "const fs=require('fs'),a=process.argv.slice(2),d=" (js/JSON.stringify dir) ";\n"
                     "fs.appendFileSync(d+'/commands',a.slice(0,2).join(' ')+'\\n');\n"
                     "if(a[0]==='id')console.log('peer');\n"
                     "if(a[1]==='put'){fs.writeFileSync(d+'/root',fs.readFileSync(0));console.log('" v0 "')}\n"
                     "if(a[1]==='ls')console.log('" v0 " recursive');\n"
                     "if(a[1]==='get')process.stdout.write(fs.readFileSync(d+'/root'));\n")
                #js {:mode 493})
(.writeFileSync fs (.join path dir "config") "{\"Identity\":{\"PeerID\":\"peer\"}}")
(.writeFileSync fs (.join path dir "api") "/ip4/127.0.0.1/tcp/1")

(defn run
  "-> {:refused message} or {:result r}, with the commands Kubo saw."
  [content rows]
  (let [inv (js/Buffer.from (apply str (map (fn [[k n]] (str "{\"cid\":\"" k "\",\"bytes\":" n "}\n")) rows)))
        file #(.join path dir %)]
    (.writeFileSync fs (file "inventory.jsonl") inv)
    (.writeFileSync fs (file "lake.car") content)
    (.writeFileSync fs log "")
    (merge (try {:result (i/import-batch {:inventory (file "inventory.jsonl") :sha256 (.toString (sha inv) "hex") :count (count rows)
                                          :start-row 0 :max-blocks (count rows) :car (file "lake.car")
                                          :car-sha256 (.toString (sha content) "hex") :ipfs-bin ipfs :ipfs-path dir :min-free-bytes 0})}
                (catch :default e {:refused (g/message e)}))
           {:commands (str/split-lines (str/trim (.readFileSync fs log "utf8")))})))

(println "import-lake-car gate:")
(doseq [[label blocks] [["in inventory order" good] ["in another order" (reverse good)]]]
  (let [r (run (car blocks) rows)]
    (check (str "the exact blocks are imported, " label)
           (and (= 3 (get-in r [:result "blocks"])) (= ["id -f" "dag import" "dag put" "pin ls" "dag get"] (:commands r))))))
(doseq [[label content rows reason]
        [["block replaced by another" (car [(good 0) stranger (good 2)]) rows "outside the inventory"]
         ["extra block" (car (conj good stranger)) rows "outside the inventory"]
         ["same block twice" (car (conj good (good 1))) rows "outside the inventory"]
         ["same digest, other codec" (car [(good 0) [(cid b "70") b] (good 2)]) rows "outside the inventory"]
         ["block missing" (car (take 2 good)) rows "lacks 1 inventory"]
         ["no blocks" (car []) rows "lacks 3 inventory"]
         ["bytes under a wrong CID" (car [(good 0) [(cid b "55") (js/Buffer.from "betA")] (good 2)]) rows "differs from its inventory"]
         ["size differs from the inventory" (car good) (assoc-in rows [1 1] 5) "differs from its inventory"]
         ["cut short" (.subarray (car good) 0 -1) rows "truncated"]
         ["cut inside a length" (cat (car good) (hex "80")) rows "invalid length"]
         ["section shorter than a CID" (cat (car good) (hex "020155")) rows "invalid block"]
         ["not a sha2-256 CID" (car (conj good [(cat (hex "01551320") (js/Buffer.alloc 32)) (js/Buffer.from "x")])) rows "unsupported block CID"]
         ["not CARv1" (car good (hex "a16776657273696f6e02")) rows "not version 1"]]]
  (let [r (run content rows)]
    (check (str label " is refused before Kubo: " (:refused r))
           (and (str/includes? (str (:refused r)) reason) (= [""] (:commands r))))))
(.rmSync fs dir #js {:recursive true})

(if (zero? @failures) (println "import-lake-car gate: ok")
    (do (println "import-lake-car gate:" @failures "failed") (js/process.exit 1)))
