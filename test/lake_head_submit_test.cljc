;; Gate for `lake_head.cljk submit` on yataverse/lake: an epoch that does not
;; extend the head is refused and nothing is sent to a witness.
;; Seven local servers stand in for the witnesses and report a head without a
;; proof, so the runs use --landed. Proof checking has its own gates.
;; Run with lake_head.cljk's own classpath:
;;   node <release>/engine/cli.js --classpath "<the classpath in deploy/lake_head.cljk>" test/lake_head_submit_test.cljc
(ns lake-head-submit-test
  (:require [clojure.string :as str]))

(def fs (js/require "node:fs"))
(def path (js/require "node:path"))
(def cp (js/require "node:child_process"))
(def nc (js/require "node:crypto"))
(def dir (.mkdtempSync fs (.join path (.tmpdir (js/require "node:os")) "lake-head-submit-")))
(def argv (vec (array-seq (aget js/process "argv"))))
(def engine (vec (take-while #(not (str/ends-with? % "lake_head_submit_test.cljc")) argv)))
(def failures (atom 0))
(defn check [label ok] (println (if ok "  ✓" "  ✗") label) (when-not ok (swap! failures inc)))

(defn cid-of
  "Independent of lake_head: the next epoch's `prev` names this CID."
  [n] (get (js->clj (js/JSON.parse (.readFileSync fs (str "deploy/lake-manifests/epoch-" (inc n) ".json") "utf8"))) "prev"))
(defn epoch-file [n] (str "deploy/lake-manifests/epoch-" n ".json"))
(def other-cid (str "bafkrei" (apply str (repeat 52 "a"))))

(def head (atom nil))        ; what every witness reports
(def submitted (atom []))    ; what any witness received
(defn answer [req res]
  (if (= "POST" (.-method req))
    (let [body (atom "")]
      (.on req "data" #(swap! body str %))
      (.on req "end" (fn []
                       (let [r (get (js->clj (js/JSON.parse @body)) "record")]
                         (swap! submitted conj r)
                         (reset! head {"seq" (get r "seq") "cid" (get r "cid")})
                         (.end res "{}")))))
    (.end res (js/JSON.stringify (clj->js {"head" @head})))))

(defn listen [] (js/Promise. (fn [done] (let [s (.createServer (js/require "node:http") answer)]
                                          (.listen s 0 "127.0.0.1" #(done s))))))
(defn submit [seq' cid & more]
  (js/Promise.
   (fn [done]
     (reset! submitted [])
     (.execFile cp (first engine)
                (clj->js (concat (rest engine) ["deploy/lake_head.cljk" "submit" (.join path dir "ledger.edn") (str seq') cid] more ["--landed=5"]))
                (fn [err stdout _] (done {:code (if err (.-code err) 0) :out (str/trim stdout) :sent (count @submitted)}))))))
(defn manifest [n] (str "--manifest=" (epoch-file n)))
(defn at [n] {"seq" n "cid" (cid-of n)})
(defn write! [name text] (let [f (.join path dir name)] (.writeFileSync fs f text) f))
(defn altered [name f]
  (write! name (js/JSON.stringify (clj->js (f (js->clj (js/JSON.parse (.readFileSync fs (epoch-file 5) "utf8"))))))))
(defn raw-cid [file]
  (let [b (js/Buffer.concat #js [(js/Buffer.from "01551220" "hex") (-> (.createHash nc "sha256") (.update (.readFileSync fs file)) (.digest))])
        bits (str (str/join (map #(.padStart (.toString % 2) 8 "0") (array-seq b))) "00")]
    (str "b" (str/join (map #(nth "abcdefghijklmnopqrstuvwxyz234567" (js/parseInt (str/join %) 2)) (partition 5 bits))))))

(defn refused [label head' reason seq' cid & more]
  (fn []
    (reset! head head')
    (-> (apply submit seq' cid more)
        (.then (fn [r] (check (str label ": " (:out r))
                              (and (= 1 (:code r)) (zero? (:sent r)) (str/includes? (:out r) reason))))))))

(defn cases []
  (let [skipped (altered "skipped.json" #(assoc % "epoch" 7 "prev" (cid-of 3)))
        wrong-schema (altered "schema.json" #(assoc % "schema" "x"))]
    (concat
     (for [n (range 5)] (refused (str "epoch " n " again at its own seq") (at 5) "head already at seq 5" n (cid-of n) (manifest n)))
     [(refused "an old epoch at the next seq" (at 5) "manifest is epoch 3, not 6" 6 (cid-of 3) (manifest 3))
      (refused "the old epoch's CID with another file" (at 5) "manifest file is not" 6 (cid-of 3) (manifest 5))
      (refused "no manifest file" (at 5) "needs --manifest" 6 (cid-of 3))
      (refused "a gap" (at 3) "does not follow the head" 5 (cid-of 5) (manifest 5))
      (refused "no head, not epoch 0" nil "does not follow the head" 5 (cid-of 5) (manifest 5))
      (refused "another chain's head" {"seq" 4 "cid" other-cid} "prev is not the head" 5 (cid-of 5) (manifest 5))
      (refused "seq already held by another manifest" {"seq" 5 "cid" other-cid} "head already at seq 5" 5 (cid-of 5) (manifest 5))
      (refused "a prev that is not the head" (assoc (at 5) "seq" 6) "prev is not the head" 7 (raw-cid skipped) (str "--manifest=" skipped))
      (refused "another schema" (at 4) "not a lake manifest" 5 (raw-cid wrong-schema) (str "--manifest=" wrong-schema))
      (fn [] (reset! head (at 4))
        (.then (submit 5 (cid-of 5) (manifest 5))
               (fn [r] (check (str "the next epoch is committed: " (:out r)) (and (zero? (:code r)) (= 7 (:sent r)) (str/includes? (:out r) (str "seq 5 cid " (cid-of 5))))))))
      (fn [] (reset! head nil)
        (.then (submit 0 (cid-of 0) (manifest 0))
               (fn [r] (check (str "epoch 0 starts a new log: " (:out r)) (and (zero? (:code r)) (= 7 (:sent r)))))))
      (fn [] (reset! head (at 5))
        (.then (submit 5 (cid-of 5) (manifest 5))
               (fn [r] (check (str "a rerun after the commit sends nothing: " (:out r)) (and (zero? (:code r)) (zero? (:sent r)))))))
      (fn [] (reset! head (at 4))
        (.then (submit 5 (cid-of 5) (manifest 5) "--landed=8")
               (fn [r] (check (str "too few witnesses for a head: " (:out r)) (and (= 3 (:code r)) (zero? (:sent r)))))))
      (fn [] (reset! head (at 5))
        (.then (submit 6 other-cid (str "--ref=yataverse/graph/" other-cid))
               (fn [r] (check (str "a graph ref needs no manifest: " (:out r)) (and (zero? (:code r)) (= 7 (:sent r)))))))])))

(println "lake-head submit gate:")
(-> (js/Promise.all (clj->js (repeatedly 7 listen)))
    (.then (fn [servers]
             (let [ids (map #(str "w" %) (range 7))]
               (write! "ledger.edn" (pr-str {:chain-id "test"
                                             :witnesses (mapv (fn [id s] {:id id :ip "127.0.0.1" :port (.-port (.address s))}) ids (array-seq servers))
                                             :pubkeys (zipmap ids ids)})))
             (reduce (fn [p f] (.then p (fn [_] (f)))) (js/Promise.resolve nil) (cases))))
    (.then (fn [_]
             (.rmSync fs dir #js {:recursive true})
             (println "lake-head submit gate:" (if (zero? @failures) "ok" (str @failures " failed")))
             (js/process.exit (if (zero? @failures) 0 1))))
    (.catch (fn [e] (println "lake-head submit gate: error" (.-message e)) (js/process.exit 1))))
