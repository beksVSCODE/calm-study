import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import Index from "./pages/Index";
import FlashcardDecks from "./pages/FlashcardDecks";
import DeckDetail from "./pages/DeckDetail";
import FlashcardReview from "./pages/FlashcardReview";
import DeckStats from "./pages/DeckStats";
import Focus from "./pages/Focus";
import AiTutor from "./pages/AiTutor";
import Plan from "./pages/Plan";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { useEffect } from 'react';

const queryClient = new QueryClient();
const GEMINI_API_KEY = 'AIzaSyCgzpPzCrrkvZ-LqlHdSEgruLnmxxxHkwY';

const fetchAIResponse = async (query) => {
    const response = await fetch('https://api.gemini.com/v1/ai', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GEMINI_API_KEY}`
        },
        body: JSON.stringify({ query })
    });
    return response.json();
};

const handleUserQuery = async (userInput) => {
    const response = await fetchAIResponse(userInput);
    // Обработка ответа от AI
    console.log('AI ответ:', response);
    // Здесь можно добавить логику для отображения ответа пользователю
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/focus" element={<Focus />} />
          <Route path="/ai-tutor" element={<AiTutor />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/flashcards" element={<FlashcardDecks />} />
          <Route path="/flashcards/deck/:deckId" element={<DeckDetail />} />
          <Route path="/flashcards/review/:deckId" element={<FlashcardReview />} />
          <Route path="/flashcards/stats/:deckId" element={<DeckStats />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <BottomNav />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
