import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, Pencil, Trash2, Upload, BarChart3 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getDecks, getCardsByDeck, getDueCards, createCard, updateCard, deleteCard, importCards,
  type Flashcard,
} from "@/lib/flashcardStore";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: [0, 0, 0.2, 1] as const },
  }),
};

const DeckDetail = () => {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editCard, setEditCard] = useState<Flashcard | null>(null);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [tags, setTags] = useState("");
  const [importText, setImportText] = useState("");

  const deck = getDecks().find((d) => d.id === deckId);

  const refresh = () => setCards(deckId ? getCardsByDeck(deckId) : []);
  useEffect(refresh, [deckId]);

  if (!deck || !deckId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Deck not found.</p>
      </div>
    );
  }

  const due = getDueCards(deckId).length;

  const openEditor = (card?: Flashcard) => {
    if (card) {
      setEditCard(card);
      setFront(card.front);
      setBack(card.back);
      setTags(card.tags.join(", "));
    } else {
      setEditCard(null);
      setFront("");
      setBack("");
      setTags("");
    }
    setShowEditor(true);
  };

  const handleSave = () => {
    if (!front.trim() || !back.trim()) return;
    const tagArr = tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (editCard) {
      updateCard(editCard.id, { front: front.trim(), back: back.trim(), tags: tagArr });
    } else {
      createCard(deckId, front.trim(), back.trim(), tagArr);
    }
    setShowEditor(false);
    refresh();
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    importCards(deckId, importText);
    setImportText("");
    setShowImport(false);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteCard(id);
    refresh();
  };

  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <div className="mx-auto max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/flashcards")}>
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </motion.button>
          <h1 className="text-lg font-bold text-foreground truncate max-w-[50%]">
            {deck.emoji} {deck.name}
          </h1>
          <div className="flex gap-1">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(`/flashcards/stats/${deckId}`)} className="p-2 rounded-xl text-muted-foreground">
              <BarChart3 className="h-4 w-4" />
            </motion.button>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowImport(true)} className="p-2 rounded-xl text-muted-foreground">
              <Upload className="h-4 w-4" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => openEditor()}
              className="gradient-mint flex h-8 w-8 items-center justify-center rounded-xl"
            >
              <Plus className="h-4 w-4 text-primary-foreground" />
            </motion.button>
          </div>
        </div>

        {/* Due banner */}
        {due > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate(`/flashcards/review/${deckId}`)}
              className="btn-mint w-full flex items-center justify-center gap-2"
            >
              Review {due} due card{due !== 1 ? "s" : ""}
            </motion.button>
          </motion.div>
        )}

        {/* Card list */}
        <motion.div initial="hidden" animate="visible" className="mt-5 space-y-2">
          {cards.length === 0 && (
            <motion.div custom={0} variants={fadeUp} className="card-calm text-center py-8">
              <p className="text-sm text-muted-foreground">No cards yet. Add your first!</p>
            </motion.div>
          )}
          {cards.map((card, i) => (
            <motion.div key={card.id} custom={i} variants={fadeUp} className="card-calm">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{card.front}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{card.back}</p>
                  {card.tags.length > 0 && (
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {card.tags.map((t) => (
                        <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openEditor(card)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground transition-colors">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDelete(card.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Card editor dialog */}
      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent className="rounded-3xl max-w-[calc(100vw-2rem)]">
          <DialogHeader>
            <DialogTitle>{editCard ? "Edit Card" : "New Card"}</DialogTitle>
            <DialogDescription>
              {editCard ? "Update your flashcard content." : "Add a new flashcard to this deck."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <Input placeholder="Question (front)" value={front} onChange={(e) => setFront(e.target.value)} className="rounded-2xl" />
            <Textarea placeholder="Answer (back)" value={back} onChange={(e) => setBack(e.target.value)} className="rounded-2xl min-h-[80px]" />
            <Input placeholder="Tags (comma separated)" value={tags} onChange={(e) => setTags(e.target.value)} className="rounded-2xl" />
            <motion.button whileTap={{ scale: 0.96 }} onClick={handleSave} className="btn-mint w-full">
              {editCard ? "Save Changes" : "Add Card"}
            </motion.button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import dialog */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent className="rounded-3xl max-w-[calc(100vw-2rem)]">
          <DialogHeader>
            <DialogTitle>Import Cards</DialogTitle>
            <DialogDescription>Paste text with one card per line. Use tab or " | " to separate question and answer.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <Textarea
              placeholder={"What is DNA?\tThe molecule carrying genetic info\nWhat is RNA? | Ribonucleic acid"}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="rounded-2xl min-h-[120px] text-xs"
            />
            <motion.button whileTap={{ scale: 0.96 }} onClick={handleImport} className="btn-mint w-full">
              Import
            </motion.button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DeckDetail;
