from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# ============================================================
# DAFSA IMPLEMENTATION
# ============================================================

class State:
    _id_counter = 0

    def __init__(self):
        self.id = State._id_counter
        State._id_counter += 1
        self.transitions = {}
        self.is_final = False

    def __repr__(self):
        return f"State({self.id}, final={self.is_final})"


class DAFSA:
    def __init__(self):
        self.start = State()
        self.states = {self.start}

    def reset(self):
        State._id_counter = 0
        self.start = State()
        self.states = {self.start}

    def add_word(self, word: str):
        if not word:
            return
        cur = self.start
        for ch in word:
            if ch not in cur.transitions:
                nxt = State()
                cur.transitions[ch] = nxt
                self.states.add(nxt)
            cur = cur.transitions[ch]
        cur.is_final = True

    def search(self, word: str) -> bool:
        cur = self.start
        for ch in word:
            if ch not in cur.transitions:
                return False
            cur = cur.transitions[ch]
        return cur.is_final

    def compute_heights(self):
        memo = {}
        def dfs(s: State):
            if s in memo:
                return memo[s]
            if not s.transitions:
                memo[s] = 0
                return 0
            h = 1 + max(dfs(t) for t in s.transitions.values())
            memo[s] = h
            return h

        for s in list(self.states):
            dfs(s)
        return memo

    def minimize(self):
        if not self.states:
            return

        height = self.compute_heights()

        height_groups = {}
        for s, h in height.items():
            height_groups.setdefault(h, []).append(s)

        rep = {}

        for h in sorted(height_groups.keys()):
            groups = {}
            for s in height_groups[h]:
                sig = []
                for ch, t in sorted(s.transitions.items()):
                    sig.append((ch, id(rep.get(t, t))))
                key = (s.is_final, tuple(sig))
                groups.setdefault(key, []).append(s)

            for g in groups.values():
                master = g[0]
                rep[master] = master
                for other in g[1:]:
                    rep[other] = master

        for s in self.states:
            rep.setdefault(s, s)

        new_states = set(rep[s] for s in self.states)
        for s in new_states:
            new_trans = {
                ch: rep.get(t, t)
                for ch, t in s.transitions.items()
            }
            s.transitions = new_trans

        self.states = new_states
        self.start = rep.get(self.start, self.start)

    def count_transitions(self):
        return sum(len(s.transitions) for s in self.states)

    def to_graph_json(self):
        nodes, edges = [], []
        id_map = {}

        for idx, s in enumerate(self.states):
            id_map[s] = idx

        for s in self.states:
            nodes.append({
                "id": id_map[s],
                "label": f"S{s.id}",
                "final": s.is_final,
                "start": (s is self.start)
            })

        for s in self.states:
            for ch, t in s.transitions.items():
                edges.append({
                    "source": id_map[s],
                    "target": id_map[t],
                    "label": ch
                })

        return {"nodes": nodes, "edges": edges}


# ============================================================
# WORD LIST (WORD CHAINS)
# ============================================================

WORDS = [
    "cat", "catch", "catcher", "catchers", "catching",

    "start", "starter", "starters", "starting", "startle", "startled",

    "play", "player", "players", "playful", "playfully", "playground",

    "drag", "dragon", "dragons", "dragonfly",

    "code", "coder", "coders", "coding", "encoded", "encoding",

    "star", "stare", "stared", "staring", "starry",

    "run", "runner", "runners", "running", "rerun",

    "light", "lighter", "lighting", "lights", "enlighten", "enlightened",

    "learn", "learner", "learners", "learning",

    "work", "worker", "workers", "working", "workshop",

    "game", "gamer", "gamers", "gaming",
]

USER_WORDS = []


# ============================================================
# BUILD INITIAL DAFSA
# ============================================================

dafsa = DAFSA()

def rebuild_dafsa():
    dafsa.reset()
    for w in WORDS:
        dafsa.add_word(w)

rebuild_dafsa()


# ============================================================
# API ROUTES
# ============================================================

@app.route("/")
def root():
    return "Backend is running."

@app.route("/api/levels")
def api_levels():
    return jsonify({"words": WORDS})

@app.route("/api/search")
def api_search():
    word = request.args.get("word", "").lower().strip()
    return jsonify({"found": dafsa.search(word)})

@app.route("/api/stats")
def api_stats():
    return jsonify({
        "states": len(dafsa.states),
        "transitions": dafsa.count_transitions()
    })

@app.route("/api/graph")
def api_graph():
    return jsonify(dafsa.to_graph_json())

@app.route("/api/minimize", methods=["POST"])
def api_minimize():
    before = {"states": len(dafsa.states), "transitions": dafsa.count_transitions()}
    dafsa.minimize()
    after = {"states": len(dafsa.states), "transitions": dafsa.count_transitions()}
    return jsonify({"before": before, "after": after})

# ------------------------------------------------------------
# NEW: Add Word to DAFSA (Meets Requirements)
# ------------------------------------------------------------
@app.route("/api/add_word", methods=["POST"])
def api_add_word():
    data = request.get_json()
    if not data or "word" not in data:
        return jsonify({"error": "Missing 'word' field"}), 400

    w = data["word"].lower().strip()
    if not w.isalpha():
        return jsonify({"error": "Word must contain only letters."}), 400

    USER_WORDS.append(w)

    dafsa.add_word(w)

    return jsonify({"added": w, "user_words_count": len(USER_WORDS)})


if __name__ == "__main__":
    app.run(debug=True)
