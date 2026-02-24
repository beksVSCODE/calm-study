import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, FileText, Layers, Bot, Trash2, Target } from "lucide-react";
import { createCard, createDeck, getDecks } from "../lib/flashcardStore";

const GEMINI_API_KEY = 'AIzaSyCgzpPzCrrkvZ-LqlHdSEgruLnmxxxHkwY';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
const CHAT_HISTORY_KEY = 'studi_ai_chat_history';
const TASKS_STORAGE_KEY = 'studi_tasks';

interface Message {
  id: number;
  text: string;
  from: "user" | "ai";
  flashcardsCreated?: number;
}

interface FlashcardData {
  front: string;
  back: string;
}

interface Task {
  id: number;
  text: string;
  done: boolean;
  day: number;
  aiSuggested?: boolean;
  priority?: 'urgent' | 'medium' | 'low';
  deadline?: string;
}

const quickActions = [
  { icon: Sparkles, label: "Объясни эту тему" },
  { icon: FileText, label: "Резюмируй" },
  { icon: Layers, label: "Создать карточки", isFlashcardMode: true },
  { icon: Target, label: "Анализ задач", isTaskAnalysis: true },
];

const AiTutor = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.length > 0 ? parsed : [
          { id: 0, text: "Привет! Я твой помощник по учебе. Я помогу тебе бороться с прокрастинацией, повысить концентрацию и сделать обучение более осознанным. Задавай любые вопросы! 😊", from: "ai" },
        ];
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
    return [
      { id: 0, text: "Привет! Я твой помощник по учебе. Я помогу тебе бороться с прокрастинацией, повысить концентрацию и сделать обучение более осознанным. Задавай любые вопросы! 😊", from: "ai" },
    ];
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreatingFlashcards, setIsCreatingFlashcards] = useState(false);

  // Сохранение истории при изменении сообщений
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error('Error saving chat history:', error);
    }
  }, [messages]);

  // Функция очистки истории
  const clearHistory = () => {
    const initialMessage: Message = {
      id: Date.now(),
      text: "Привет! Я твой помощник по учебе. Я помогу тебе бороться с прокрастинацией, повысить концентрацию и сделать обучение более осознанным. Задавай любые вопросы! 😊",
      from: "ai"
    };
    setMessages([initialMessage]);
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify([initialMessage]));
  };

  // Функция получения задач из localStorage
  const getTasks = (): Task[] => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
    return [];
  };

  // Функция анализа задач через AI
  const analyzeTasksWithAI = async (): Promise<void> => {
    const tasks = getTasks();
    
    if (tasks.length === 0) {
      const noTasksMsg: Message = {
        id: Date.now(),
        text: "📋 У тебя пока нет задач в планировщике. Добавь задачи в разделе 'План', и я помогу тебе расставить приоритеты!",
        from: "ai"
      };
      setMessages((prev) => [...prev, noTasksMsg]);
      return;
    }

    setIsLoading(true);

    const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
    const today = new Date().getDay();
    const todayIdx = today === 0 ? 6 : today - 1;

    const tasksByDay = tasks.map(task => ({
      ...task,
      dayName: DAYS[task.day],
      isToday: task.day === todayIdx,
      isOverdue: task.day < todayIdx && !task.done,
      priorityLabel: task.priority === 'urgent' ? '🔴 СРОЧНО' : task.priority === 'medium' ? '🟡 СРЕДНЕ' : task.priority === 'low' ? '🟢 НЕСРОЧНО' : '',
      deadlineLabel: task.deadline ? `⏰ до ${task.deadline}` : ''
    }));

    const incompleteTasks = tasksByDay.filter(t => !t.done);
    const completedCount = tasks.filter(t => t.done).length;
    const urgentTasks = incompleteTasks.filter(t => t.priority === 'urgent').length;
    const tasksWithDeadline = incompleteTasks.filter(t => t.deadline).length;

    const tasksDescription = incompleteTasks.map(t => 
      `- ${t.text} (${t.dayName}${t.isToday ? ' - СЕГОДНЯ' : ''}${t.isOverdue ? ' - ПРОСРОЧЕНО' : ''}) ${t.priorityLabel}${t.deadlineLabel ? ' ' + t.deadlineLabel : ''}`
    ).join('\n');

    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Ты - AI-ассистент в приложении STUDI для помощи студентам с планированием и борьбой с прокрастинацией.

Проанализируй следующие задачи студента:

НЕЗАВЕРШЕННЫЕ ЗАДАЧИ:
${tasksDescription}

СТАТИСТИКА:
- Всего задач: ${tasks.length}
- Выполнено: ${completedCount}
- Осталось: ${incompleteTasks.length}
- Срочных (🔴): ${urgentTasks}
- С дедлайном: ${tasksWithDeadline}

Дай:
1. Краткий анализ текущей ситуации (1-2 предложения), ОБЯЗАТЕЛЬНО учитывай приоритеты и дедлайны
2. ТОП-3 приоритетные задачи с объяснением почему (учитывай ПРИОРИТЕТЫ, ДЕДЛАЙНЫ, просроченные и сегодняшние)
3. Мотивационный совет для продуктивности
4. Рекомендацию по времени (когда лучше начать, учитывая дедлайны)

ВАЖНО: 
- Срочные задачи (🔴) должны быть в приоритете
- Задачи с ближайшими дедлайнами (⏰) критически важны
- Учитывай текущее время при планировании

Будь дружелюбным, поддерживающим и конкретным. Используй эмодзи.`
            }]
          }]
        })
      });

      if (!response.ok) throw new Error('Failed to analyze tasks');

      const data = await response.json();
      const analysisText = data.candidates[0]?.content?.parts[0]?.text || "Не удалось проанализировать задачи. Попробуй еще раз!";

      const analysisMsg: Message = {
        id: Date.now(),
        text: `📊 **Анализ твоих задач:**\n\n${analysisText}`,
        from: "ai"
      };

      setMessages((prev) => [...prev, analysisMsg]);
    } catch (error) {
      console.error('Task analysis error:', error);
      const errorMsg: Message = {
        id: Date.now(),
        text: "Упс! Не удалось проанализировать задачи. Попробуй еще раз через несколько секунд. 🔄",
        from: "ai"
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const createFlashcardsFromAI = async (topic: string): Promise<FlashcardData[]> => {
    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Создай 5-7 flashcard карточек для изучения темы: "${topic}". 
              
Формат ответа должен быть СТРОГО в JSON:
{"flashcards": [{"front": "вопрос", "back": "ответ"}, ...]}

Не добавляй никакого дополнительного текста, только JSON.`
            }]
          }]
        })
      });

      if (!response.ok) throw new Error('Failed to generate flashcards');
      
      const data = await response.json();
      const text = data.candidates[0]?.content?.parts[0]?.text || '';
      
      // Извлекаем JSON из ответа
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.flashcards || [];
      }
      return [];
    } catch (error) {
      console.error('Flashcard generation error:', error);
      return [];
    }
  };

  const fetchAIResponse = async (userMessage: string, shouldCreateFlashcards: boolean = false): Promise<{ text: string; flashcardsCreated?: number; deckName?: string }> => {
    try {
      const systemPrompt = `Ты - AI-ассистент в приложении STUDI, созданный для помощи студентам. Твоя главная миссия:
- Помогать бороться с прокрастинацией и поддерживать мотивацию
- Повышать концентрацию и фокус во время учебы
- Способствовать осознанному и эффективному обучению
- Снижать тревожность и стресс, связанные с учебой

Отвечай дружелюбно, поддерживающе и конструктивно. Давай практические советы. Используй эмодзи для более теплого общения.`;

      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${systemPrompt}\n\nВопрос студента: ${userMessage}`
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch AI response');
      }

      const data = await response.json();
      const aiText = data.candidates[0]?.content?.parts[0]?.text || "Извини, я не смог обработать твой запрос. Попробуй еще раз! 😊";
      
      let flashcardsCount = 0;
      let deckName = "";
      
      // Если нужно создать карточки
      if (shouldCreateFlashcards) {
        const flashcardsData = await createFlashcardsFromAI(userMessage);
        if (flashcardsData.length > 0) {
          // Создаем новую колоду для каждой темы
          // Генерируем название на основе темы (первые 30 символов)
          const topicName = userMessage.length > 30 
            ? userMessage.substring(0, 30) + "..." 
            : userMessage;
          
          // Создаем уникальную колоду для этой темы
          const newDeck = createDeck(topicName, "🤖");
          deckName = topicName;
          
          // Создаем карточки в новой колоде
          flashcardsData.forEach(card => {
            createCard(newDeck.id, card.front, card.back);
          });
          
          flashcardsCount = flashcardsData.length;
        }
      }
      
      return { text: aiText, flashcardsCreated: flashcardsCount, deckName };
    } catch (error) {
      console.error('AI Error:', error);
      return { text: "Упс! Что-то пошло не так. Попробуй еще раз через несколько секунд. 🔄" };
    }
  };

  const sendMessage = async (text: string, createFlashcards: boolean = false) => {
    if (!text.trim() || isLoading) return;
    
    const shouldCreate = createFlashcards || isCreatingFlashcards;
    
    const userMsg: Message = { id: Date.now(), text, from: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setIsCreatingFlashcards(false);

    try {
      const aiResponse = await fetchAIResponse(text, shouldCreate);
      const aiMsg: Message = {
        id: Date.now() + 1,
        text: aiResponse.flashcardsCreated 
          ? `${aiResponse.text}\n\n✅ Создано ${aiResponse.flashcardsCreated} флеш-карточек в новой колоде "${aiResponse.deckName}"! 📝\n\nТеперь ты можешь найти их в разделе Flashcards.`
          : aiResponse.text,
        from: "ai",
        flashcardsCreated: aiResponse.flashcardsCreated,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error('Message error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg px-5 pt-14 pb-3 shadow-soft">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="gradient-mint flex h-10 w-10 items-center justify-center rounded-full">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <p className="text-base font-bold text-foreground">STUDI AI</p>
            <p className="text-xs text-muted-foreground">Онлайн • Готов помочь</p>
          </div>
          {messages.length > 1 && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={clearHistory}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-muted hover:bg-muted/80 transition-colors"
              title="Очистить историю"
            >
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </motion.button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 pb-44">
        <div className="mx-auto max-w-lg space-y-3">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.from === "user"
                    ? "bg-muted text-foreground rounded-br-md"
                    : "gradient-mint text-primary-foreground rounded-bl-md"
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="gradient-mint max-w-[80%] rounded-2xl rounded-bl-md px-4 py-3 text-sm text-primary-foreground">
                <div className="flex gap-1">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-primary-foreground" style={{ animationDelay: '0ms' }}></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-primary-foreground" style={{ animationDelay: '150ms' }}></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-primary-foreground" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input area */}
      <div className="fixed bottom-20 left-0 right-0 z-20 bg-background/80 backdrop-blur-lg px-5 pb-3 pt-2">
        <div className="mx-auto max-w-lg">
          {/* Quick actions */}
          <div className="mb-2 flex gap-2 overflow-x-auto no-scrollbar">
            {quickActions.map((action) => (
              <motion.button
                key={action.label}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (action.isFlashcardMode) {
                    setIsCreatingFlashcards(true);
                    const aiMsg: Message = {
                      id: Date.now(),
                      text: "📚 Отлично! Укажите тему, по которой нужно создать флеш-карточки. Например: 'Фотосинтез', 'Теорема Пифагора', 'Основы React' и т.д.",
                      from: "ai",
                    };
                    setMessages((prev) => [...prev, aiMsg]);
                  } else if (action.isTaskAnalysis) {
                    analyzeTasksWithAI();
                  } else {
                    sendMessage(action.label);
                  }
                }}
                className="chip chip-inactive flex items-center gap-1.5 whitespace-nowrap text-xs"
              >
                <action.icon className="h-3.5 w-3.5" />
                {action.label}
              </motion.button>
            ))}
          </div>
          {/* Text input */}
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isLoading && sendMessage(input)}
              placeholder={isLoading ? "Думаю..." : isCreatingFlashcards ? "Введите тему для карточек..." : "Задай любой вопрос..."}
              disabled={isLoading}
              className="flex-1 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => sendMessage(input)}
              disabled={isLoading}
              className="gradient-mint flex h-11 w-11 items-center justify-center rounded-full shadow-glow-mint disabled:opacity-50"
            >
              <Send className="h-4 w-4 text-primary-foreground" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiTutor;
