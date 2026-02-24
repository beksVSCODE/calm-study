import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, BookOpen, ArrowLeft, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getDecks, createDeck, deleteDeck, getCardsByDeck, getDueCards, type Deck } from "@/lib/flashcardStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const EMOJIS = ["📚", "🧪", "🔢", "🌍", "🎨", "💻", "📖", "🧠"];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: [0, 0, 0.2, 1] as const },
  }),
};

const FlashcardDecks = () => {
  const navigate = useNavigate();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("📚");

  const refresh = () => setDecks(getDecks());
  useEffect(refresh, []);

  const handleCreate = () => {
    if (!newName.trim()) return;
    createDeck(newName.trim(), newEmoji);
    setNewName("");
    setNewEmoji("📚");
    setShowCreate(false);
    refresh();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteDeck(id);
    refresh();
  };

  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <div className="mx-auto max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/")}>
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </motion.button>
          <h1 className="text-lg font-bold text-foreground">My Decks</h1>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowCreate(true)}
            className="gradient-mint flex h-8 w-8 items-center justify-center rounded-xl"
          >
            <Plus className="h-4 w-4 text-primary-foreground" />
          </motion.button>
        </div>

        {/* Deck list */}
        <motion.div initial="hidden" animate="visible" className="mt-6 space-y-3">
          {decks.length === 0 && (
            <motion.div custom={0} variants={fadeUp} className="card-calm text-center py-10">
              <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-3 text-sm text-muted-foreground">No decks yet. Create your first!</p>
            </motion.div>
          )}
          {decks.map((deck, i) => {
            const total = getCardsByDeck(deck.id).length;
            const due = getDueCards(deck.id).length;
            return (
              <motion.div
                key={deck.id}
                custom={i}
                variants={fadeUp}
                className="card-calm cursor-pointer"
                onClick={() => navigate(`/flashcards/deck/${deck.id}`)}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{deck.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-foreground truncate">{deck.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {total} card{total !== 1 ? "s" : ""} · {due} due
                    </p>
                  </div>
                  {due > 0 && (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => { e.stopPropagation(); navigate(`/flashcards/review/${deck.id}`); }}
                      className="btn-mint text-xs px-4 py-2"
                    >
                      Review
                    </motion.button>
                  )}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => handleDelete(deck.id, e)}
                    className="p-2 rounded-xl text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Create deck dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="rounded-3xl max-w-[calc(100vw-2rem)]">
          <DialogHeader>
            <DialogTitle>New Deck</DialogTitle>
            <DialogDescription>Create a subject deck to organize your flashcards.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <Input
              placeholder="Deck name (e.g. Biology)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              className="rounded-2xl"
            />
            <div>
              <p className="text-xs text-muted-foreground mb-2">Choose an icon</p>
              <div className="flex gap-2 flex-wrap">
                {EMOJIS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setNewEmoji(e)}
                    className={`text-xl p-2 rounded-xl transition-all ${
                      newEmoji === e ? "bg-primary/15 scale-110" : "hover:bg-secondary"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleCreate}
              className="btn-mint w-full"
            >
              Create Deck
            </motion.button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FlashcardDecks;
