import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Check, Sparkles } from "lucide-react";

const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const TASKS_STORAGE_KEY = 'studi_tasks';

type Priority = 'urgent' | 'medium' | 'low';

interface Task {
  id: number;
  text: string;
  done: boolean;
  day: number;
  aiSuggested?: boolean;
  priority?: Priority;
  deadline?: string;
}

const today = new Date().getDay(); // 0=Sun
const todayIdx = today === 0 ? 6 : today - 1; // convert to Mon=0

const initialTasks: Task[] = [
  { id: 1, text: "Проверить Биологию гл.4", done: false, day: todayIdx, aiSuggested: true, priority: 'urgent', deadline: '18:00' },
  { id: 2, text: "Задачи по математике", done: true, day: todayIdx, priority: 'medium', deadline: '14:00' },
  { id: 3, text: "Читать конспект по истории", done: false, day: (todayIdx + 1) % 7, priority: 'low', deadline: '20:00' },
  { id: 4, text: "Флеш-карты по химии", done: false, day: (todayIdx + 2) % 7, aiSuggested: true, priority: 'medium', deadline: '16:30' },
];

const Plan = () => {
  const [selectedDay, setSelectedDay] = useState(todayIdx);
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
    return initialTasks;
  });
  const [newTask, setNewTask] = useState("");
  const [adding, setAdding] = useState(false);
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');
  const [newTaskDeadline, setNewTaskDeadline] = useState("");

  // Сохранение задач при изменении
  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  }, [tasks]);

  const dayTasks = tasks.filter((t) => t.day === selectedDay);

  const toggleTask = (id: number) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks((prev) => [...prev, { 
      id: Date.now(), 
      text: newTask, 
      done: false, 
      day: selectedDay, 
      priority: newTaskPriority,
      deadline: newTaskDeadline || undefined
    }]);
    setNewTask("");
    setNewTaskPriority('medium');
    setNewTaskDeadline("");
    setAdding(false);
  };

  const setDeadline = (id: number, deadline: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, deadline } : t)));
  };

  const setPriority = (id: number, priority: Priority) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, priority } : t)));
  };

  const getPriorityColor = (priority?: Priority) => {
    switch (priority) {
      case 'urgent':
        return 'border-red-500';
      case 'medium':
        return 'border-yellow-500';
      case 'low':
        return 'border-green-500';
      default:
        return 'border-border';
    }
  };

  const getPriorityBgColor = (priority?: Priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-500/10';
      case 'medium':
        return 'bg-yellow-500/10';
      case 'low':
        return 'bg-green-500/10';
      default:
        return '';
    }
  };

  const getPriorityLabel = (priority?: Priority) => {
    switch (priority) {
      case 'urgent':
        return 'Срочно';
      case 'medium':
        return 'Скоро';
      case 'low':
        return 'Не срочно';
      default:
        return '';
    }
  };

  const getPriorityTextColor = (priority?: Priority) => {
    switch (priority) {
      case 'urgent':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const getDate = (dayIndex: number) => {
    const now = new Date();
    const diff = dayIndex - todayIdx;
    const date = new Date(now);
    date.setDate(now.getDate() + diff);
    return date.getDate();
  };

  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <div className="mx-auto max-w-lg">
        <h1 className="text-xl font-bold text-foreground">План</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ваш недельный обзор</p>

        {/* Week row */}
        <div className="mt-6 flex justify-between">
          {DAYS.map((day, i) => (
            <motion.button
              key={day}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedDay(i)}
              className={`flex flex-col items-center gap-1 rounded-2xl px-2.5 py-2 transition-colors ${
                i === selectedDay
                  ? "gradient-mint text-primary-foreground shadow-glow-mint"
                  : i === todayIdx
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <span className="text-[10px] font-semibold uppercase">{day}</span>
              <span className="text-sm font-bold">{getDate(i)}</span>
            </motion.button>
          ))}
        </div>

        {/* Tasks */}
        <div className="mt-6 space-y-3">
          {dayTasks.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">Нет задач на этот день</p>
          )}
          {dayTasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`card-calm flex items-center gap-3 border-l-4 ${getPriorityColor(task.priority)} ${getPriorityBgColor(task.priority)}`}
            >
              <motion.button
                whileTap={{ scale: 0.8 }}
                onClick={() => toggleTask(task.id)}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                  task.done
                    ? "gradient-mint border-transparent"
                    : "border-border"
                }`}
              >
                {task.done && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
              </motion.button>
              
              <div className="flex-1 flex flex-col gap-0.5">
                <span
                  className={`text-sm font-medium ${
                    task.done ? "line-through text-muted-foreground" : "text-foreground"
                  }`}
                >
                  {task.text}
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {task.priority && (
                    <span className={`text-xs font-semibold ${getPriorityTextColor(task.priority)}`}>
                      {getPriorityLabel(task.priority)}
                    </span>
                  )}
                  {task.deadline && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <span>⏰</span>
                      <span>до {task.deadline}</span>
                    </span>
                  )}
                </div>
              </div>
              
              {/* Priority selector */}
              <div className="flex gap-1">
                <button
                  onClick={() => setPriority(task.id, 'urgent')}
                  className={`h-5 w-5 rounded-full border-2 transition-all ${
                    task.priority === 'urgent' 
                      ? 'bg-red-500 border-red-500' 
                      : 'border-red-500/30 hover:border-red-500'
                  }`}
                  title="Срочно"
                />
                <button
                  onClick={() => setPriority(task.id, 'medium')}
                  className={`h-5 w-5 rounded-full border-2 transition-all ${
                    task.priority === 'medium' 
                      ? 'bg-yellow-500 border-yellow-500' 
                      : 'border-yellow-500/30 hover:border-yellow-500'
                  }`}
                  title="Средне"
                />
                <button
                  onClick={() => setPriority(task.id, 'low')}
                  className={`h-5 w-5 rounded-full border-2 transition-all ${
                    task.priority === 'low' 
                      ? 'bg-green-500 border-green-500' 
                      : 'border-green-500/30 hover:border-green-500'
                  }`}
                  title="Несрочно"
                />
              </div>
              
              {task.aiSuggested && (
                <Sparkles className="h-4 w-4 text-primary/50" />
              )}
            </motion.div>
          ))}
        </div>

        {/* Add task */}
        {adding ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 space-y-3"
          >
            <input
              autoFocus
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              placeholder="Новая задача..."
              className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
            />
            
            {/* Priority selector for new task */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Приоритет:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setNewTaskPriority('urgent')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-xs font-medium transition-all ${
                    newTaskPriority === 'urgent'
                      ? 'bg-red-500 border-red-500 text-white'
                      : 'border-red-500/30 text-red-600 hover:border-red-500'
                  }`}
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  Срочно
                </button>
                <button
                  onClick={() => setNewTaskPriority('medium')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-xs font-medium transition-all ${
                    newTaskPriority === 'medium'
                      ? 'bg-yellow-500 border-yellow-500 text-white'
                      : 'border-yellow-500/30 text-yellow-600 hover:border-yellow-500'
                  }`}
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
                  Средне
                </button>
                <button
                  onClick={() => setNewTaskPriority('low')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-xs font-medium transition-all ${
                    newTaskPriority === 'low'
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-green-500/30 text-green-600 hover:border-green-500'
                  }`}
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  Несрочно
                </button>
              </div>
            </div>
            
            {/* Deadline input */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Дедлайн:</span>
              <input
                type="time"
                value={newTaskDeadline}
                onChange={(e) => setNewTaskDeadline(e.target.value)}
                className="flex-1 rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="Не указано"
              />
            </div>
            
            <motion.button whileTap={{ scale: 0.95 }} onClick={addTask} className="btn-mint w-full">
              Добавить
            </motion.button>
          </motion.div>
        ) : (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAdding(true)}
            className="mt-4 btn-outline-calm w-full flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Добавить задачу
          </motion.button>
        )}
      </div>
    </div>
  );
};

export default Plan;
