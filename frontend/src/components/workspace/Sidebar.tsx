import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Home, 
  User, 
  ChevronLeft, 
  LogOut, 
  MoonIcon, 
  SunIcon, 
  Settings,
  Folder,
  MessageSquare,
  FileText,
  Plus,
  Calendar,
  Edit2,
  Trash2,
  X,
  Check,
  AlertTriangle
} from "lucide-react";
import { useTheme } from "../theme-provider";

interface UserData {
  email: string;
  username: string;
}

interface TaskItem {
  id: string;
  title: string;
  date: Date;
  fileInfo?: {
    name: string;
    url: string;
  };
}

interface SidebarProps {
  user: UserData | null;
  tasks: TaskItem[];
  activeTaskId: string | null;
  onTaskClick: (taskId: string) => void;
  onCreateTask: () => void;
  onLogout: () => void;
  onClose: () => void;
  onDeleteTask: (taskId: string) => void;
  onRenameTask: (taskId: string, newTitle: string) => void;
}

const sidebarVariants = {
  open: {
    x: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
      mass: 1
    }
  },
  closed: {
    x: "-100%",
    opacity: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 35,
      mass: 1
    }
  }
};

// 新增自定义确认弹窗组件
const DeleteConfirmDialog: React.FC<{
  isOpen: boolean;
  taskName: string;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ isOpen, taskName, onCancel, onConfirm }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-card border border-border rounded-lg shadow-lg max-w-md w-full p-4"
      >
        <div className="flex items-start mb-4">
          <AlertTriangle className="h-6 w-6 text-destructive mr-2 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold">确认删除</h3>
            <p className="text-muted-foreground text-sm mt-1">
              您确定要删除任务 <span className="font-medium text-foreground">"{taskName}"</span> 吗？此操作无法撤销。
            </p>
          </div>
        </div>
        
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onCancel}
            className="py-1.5 px-3 rounded-md border border-input hover:bg-muted transition-colors text-sm"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="py-1.5 px-3 rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors text-sm flex items-center gap-1"
          >
            <Trash2 className="h-3.5 w-3.5" />
            删除
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const Sidebar: React.FC<SidebarProps> = ({
  user,
  tasks,
  activeTaskId,
  onTaskClick,
  onCreateTask,
  onLogout,
  onClose,
  onDeleteTask,
  onRenameTask
}) => {
  const { theme, setTheme } = useTheme();
  const mounted = React.useRef(true);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<{ id: string, title: string } | null>(null);

  // 处理任务重命名开始
  const handleStartRename = (taskId: string, currentTitle: string) => {
    setEditingTaskId(taskId);
    setNewTaskTitle(currentTitle);
  };

  // 处理任务重命名取消
  const handleCancelRename = () => {
    setEditingTaskId(null);
    setNewTaskTitle("");
  };

  // 处理任务重命名确认
  const handleSaveRename = (taskId: string) => {
    if (newTaskTitle.trim()) {
      onRenameTask(taskId, newTaskTitle);
    }
    setEditingTaskId(null);
    setNewTaskTitle("");
  };

  // 处理任务删除
  const handleDeleteTask = (e: React.MouseEvent, taskId: string, taskTitle: string) => {
    e.stopPropagation(); // 防止触发任务选择
    setTaskToDelete({ id: taskId, title: taskTitle });
    setDeleteConfirmOpen(true);
  };
  
  // 确认删除任务
  const confirmDelete = () => {
    if (taskToDelete) {
      onDeleteTask(taskToDelete.id);
      setDeleteConfirmOpen(false);
      setTaskToDelete(null);
    }
  };
  
  // 取消删除任务
  const cancelDelete = () => {
    setDeleteConfirmOpen(false);
    setTaskToDelete(null);
  };

  return (
    <>
      <motion.aside
        initial="closed"
        animate="open"
        exit="closed"
        variants={sidebarVariants}
        className="w-72 bg-card/80 backdrop-blur-sm border-r border-border flex flex-col h-screen fixed left-0 top-0 z-20"
      >
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-bold text-gradient flex items-center gap-2">
            <Folder className="h-5 w-5 text-primary" />
            工作区
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        {/* 用户信息 */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{user?.username || '访客'}</p>
              <p className="text-sm text-muted-foreground">{user?.email || '-'}</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button 
              onClick={onLogout}
              className="flex-1 py-1.5 px-2 rounded-md bg-primary/10 hover:bg-primary/20 text-primary text-sm flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
            <button
              className="w-9 h-9 rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground flex items-center justify-center transition-colors"
            >
              <Settings className="h-4 w-4" />
            </button>
            {mounted && (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="w-9 h-9 rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground flex items-center justify-center transition-colors"
              >
                {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>

        {/* 新建任务按钮 */}
        <div className="p-4">
          <button
            onClick={onCreateTask}
            className="w-full py-2 px-4 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            新建任务
          </button>
        </div>

        {/* 任务列表 */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex items-center mb-3">
            <MessageSquare className="h-4 w-4 mr-2 text-primary" />
            <h3 className="font-medium">任务列表</h3>
          </div>
          
          {tasks.length > 0 ? (
            <div className="space-y-2">
              {tasks.map(task => (
                <motion.div
                  key={task.id}
                  className={`w-full rounded-md hover:bg-muted group transition-colors ${
                    activeTaskId === task.id ? 'bg-muted/80' : ''
                  }`}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  {editingTaskId === task.id ? (
                    // 编辑模式
                    <div className="p-2.5 flex items-center gap-2">
                      {task.fileInfo ? 
                        <FileText className="h-4 w-4 mt-0.5 text-primary" /> : 
                        <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      }
                      <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        autoFocus
                        className="flex-1 text-sm bg-background border border-input rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <button
                        onClick={() => handleSaveRename(task.id)}
                        className="p-1 rounded-md hover:bg-primary/10 text-primary"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={handleCancelRename}
                        className="p-1 rounded-md hover:bg-destructive/10 text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    // 显示模式
                    <div 
                      onClick={() => onTaskClick(task.id)}
                      className="p-2.5 flex items-start gap-2"
                    >
                      {task.fileInfo ? 
                        <FileText className="h-4 w-4 mt-0.5 text-primary" /> : 
                        <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      }
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{task.title}</p>
                        <div className="flex items-center mt-1">
                          <Calendar className="h-3 w-3 text-muted-foreground mr-1" />
                          <p className="text-xs text-muted-foreground">
                            {task.date.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartRename(task.id, task.title);
                          }}
                          className="p-1 rounded-md hover:bg-muted-foreground/10 text-muted-foreground"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteTask(e, task.id, task.title)}
                          className="p-1 rounded-md hover:bg-destructive/10 text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">尚无任务，点击"新建任务"开始</p>
          )}
        </div>

        {/* 底部导航 */}
        <div className="p-4 border-t border-border">
          <Link
            to="/"
            className="w-full flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary py-2 px-4 rounded-md transition-colors"
          >
            <Home className="h-4 w-4" />
            返回首页
          </Link>
        </div>
      </motion.aside>
      
      {/* 删除确认弹窗 */}
      <DeleteConfirmDialog
        isOpen={deleteConfirmOpen}
        taskName={taskToDelete?.title || ""}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </>
  );
};

export default Sidebar; 