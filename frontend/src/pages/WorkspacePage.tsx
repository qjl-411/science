import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, GripVertical, ChevronRight, FileText, Search, ArrowLeft, ChevronLeft, LogOut, Plus, X, Trash, Pencil } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend as ChartLegend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { toast } from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';

// 导入子组件
import Sidebar from "../components/workspace/Sidebar";
import ChatPanel from "../components/workspace/ChatPanel";
import PDFViewer from "../components/workspace/PDFViewer";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
//   DialogFooter,
// } from "../components/ui/dialog";
import KnowledgeGraph, { GraphData, GraphNode, GraphLink } from '../components/workspace/KnowledgeGraph';

// 数据类型定义
interface UserData {
  email: string;
  username: string;
}

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  isLoading?: boolean;
  role?: 'user' | 'assistant';
  content?: string;
  actions?: {label: string, onClick: () => void}[];
  chartData?: {
    type: 'entity' | 'relation' | 'graph';
    data: any;
  };
}

interface Task {
  id: string;
  title: string;
  date: Date;
  fileInfo?: {
    name: string;
    url: string;
  };
  messages: ChatMessage[];
}

interface Entities {
  [key: string]: string[] | undefined; // 允许任意字符串作为键
  // 保留旧的类型以防万一，但主要使用新的key
  // materials?: string[];
  // properties?: string[];
  // methods?: string[];
  // applications?: string[];
}

interface AnalysisResult {
  type: 'entity' | 'relation';
  data: any;
  showInChat: boolean;
}

ChartJS.register(ArcElement, ChartTooltip, ChartLegend);

interface WorkspaceState {
  sidebarOpen: boolean;
  user: UserData | null;
  uploadedFile: File | null;
  filePreviewUrl: string | null;
  messages: ChatMessage[];
  inputMessage: string;
  tasks: Task[];
  activeTaskId: string | null;
  selectedText: string;
  isGenerating: boolean;
  pdfPanelWidth: number;
  resizerRef: React.RefObject<HTMLDivElement>;
  workspaceRef: React.RefObject<HTMLDivElement>;
  isResizing: React.RefObject<boolean>;
  lastExtractedEntities: Array<{type: string, name: string}>;
  lastExtractedRelations: Array<{head: string, relation: string, tail: string}>;
  extractedEntities: Entities | null;
  extractedRelations: {
    source: string;
    relation: string;
    target: string;
  }[];
  analysisResult: AnalysisResult | null;
  processingState: 'idle' | 'processing' | 'completed';
  progressValue: number;
  graphData: GraphData | null;
  showGraph: boolean;
}

// 添加类型定义
interface TableRowData {
  category: string;
  entities: string[];
  color: string;
}

interface RelationData {
  source: string;
  relation: string;
  target: string;
}

// 新的数据类型和颜色定义
const newNodeColors = {
  MAT: '#FF6384', // Material (亮粉红)
  MET: '#FFCE56', // Method (亮黄)
  APL: '#4BC0C0', // Application (青色)
  DSC: '#9966FF', // Descriptor (亮紫)
  DATA: '#36A2EB', // Quantitative Data (亮蓝)
  CON: '#FF9F40', // Condition (亮橙)
  ATTR: '#50C878'  // Attribute (翠绿)
};

const newNodeTypeLabels = {
  MAT: 'Material',
  MET: 'Method',
  APL: 'Application',
  DSC: 'Descriptor',
  DATA: 'Data',
  CON: 'Condition',
  ATTR: 'Attribute'
};

// 新的锂电池阴极材料相关 Mock 数据 (英文)
const mockCathodeData = {
  // 材料 (MAT)
  materials: [
    "LiCoO2", "NMC811", "LiFePO4", "NCA", "LiMn2O4", 
    "LFP", "NMC532", "LCO", "LiNiO2", "LiNi0.5Mn1.5O4",
    "Layered Oxide", "Spinel Manganese", "Olivine Phosphate",
    "High-Voltage Spinel", "Cobalt-Free Cathode"
  ],
  
  // 方法 (MET)
  methods: [
    "Solid-State Reaction", "Sol-Gel Synthesis", "Hydrothermal Method", "Co-precipitation", 
    "Spray Pyrolysis", "XRD Analysis", "SEM Imaging", "TEM Analysis",
    "Electrochemical Impedance Spectroscopy (EIS)", "Cyclic Voltammetry (CV)",
    "Galvanostatic Charging/Discharging", "Rietveld Refinement", "In-situ XRD",
    "XPS Spectroscopy", "DFT Calculation"
  ],
  
  // 应用 (APL)
  applications: [
    "Electric Vehicles (EVs)", "Consumer Electronics", "Grid Energy Storage",
    "Portable Devices", "Power Tools", "Medical Devices", "Aerospace",
    "Smartphones", "Laptops", "Energy Storage Systems (ESS)"
  ],
  
  // 描述符 (DSC)
  descriptors: [
    "Layered structure", "Spinel structure", "Olivine structure", 
    "High energy density", "Long cycle life", "High power capability",
    "Thermal stability", "Structural stability", "Rate capability",
    "Low cost", "Environmentally friendly", "High safety performance"
  ],
  
  // 定量数据 (DATA)
  quantitativeData: [
    "Capacity: 170 mAh/g", "Voltage: 3.7 V", "Capacity: 200 mAh/g", 
    "Cycle Life: >1000 cycles", "Energy Density: 600 Wh/kg", "Voltage: 4.2 V",
    "Power Density: 1 kW/kg", "Capacity Retention: 90% after 500 cycles",
    "First Cycle Efficiency: 85%", "Coulombic Efficiency: 99.8%",
    "Specific Capacity: 140 mAh/g", "Nominal Voltage: 3.2 V",
    "Operating Temperature: -20 to 60 °C", "Charge Rate: 1C", "Discharge Rate: 2C"
  ],
  
  // 条件 (CON)
  conditions: [
    "Room Temperature", "Voltage Range: 2.5-4.3 V", "Current Rate: 0.1C", 
    "Ambient Pressure", "Electrolyte: 1M LiPF6 in EC/DMC", "Temperature: 25 °C",
    "Cut-off Voltage: 4.5 V", "Charge Rate: 0.5C", "Test Cell: CR2032 coin cell",
    "Temperature: 55 °C"
  ],
  
  // 属性 (ATTR)
  attributes: [
    "Good thermal stability", "High ionic conductivity", "Low volume expansion",
    "Stable SEI layer", "Excellent rate performance", "Improved safety",
    "High structural integrity", "Low self-discharge rate", "Reduced cobalt content",
    "Enhanced electrochemical performance", "Surface coating stability"
  ],
  
  // 预定义的 Mock 关系三元组
  relationships: [
    // MAT -> ATTR
    { source: "LiCoO2", relation: "MAT->ATTR", target: "High structural integrity" },
    { source: "NMC811", relation: "MAT->ATTR", target: "High energy density" },
    { source: "NMC811", relation: "MAT->ATTR", target: "Reduced cobalt content" },
    { source: "LiFePO4", relation: "MAT->ATTR", target: "Good thermal stability" },
    { source: "LiFePO4", relation: "MAT->ATTR", target: "Low cost" },
    { source: "NCA", relation: "MAT->ATTR", target: "High power capability" },
    { source: "LiMn2O4", relation: "MAT->ATTR", target: "Low volume expansion" },
    { source: "LiNi0.5Mn1.5O4", relation: "MAT->ATTR", target: "High structural integrity" },

    // MAT -> APL
    { source: "LiCoO2", relation: "MAT->APL", target: "Consumer Electronics" },
    { source: "NMC811", relation: "MAT->APL", target: "Electric Vehicles (EVs)" },
    { source: "LiFePO4", relation: "MAT->APL", target: "Grid Energy Storage" },
    { source: "LiFePO4", relation: "MAT->APL", target: "Power Tools" },
    { source: "NCA", relation: "MAT->APL", target: "Electric Vehicles (EVs)" },
    { source: "LiMn2O4", relation: "MAT->APL", target: "Portable Devices" },

    // MAT -> DSC
    { source: "LiCoO2", relation: "MAT->DSC", target: "Layered structure" },
    { source: "NMC811", relation: "MAT->DSC", target: "Layered structure" },
    { source: "LiFePO4", relation: "MAT->DSC", target: "Olivine structure" },
    { source: "LiMn2O4", relation: "MAT->DSC", target: "Spinel structure" },
    { source: "LiNi0.5Mn1.5O4", relation: "MAT->DSC", target: "High-Voltage Spinel" },

    // MAT -> MET
    { source: "LiCoO2", relation: "MAT->MET", target: "Solid-State Reaction" },
    { source: "NMC811", relation: "MAT->MET", target: "XRD Analysis" },
    { source: "LiFePO4", relation: "MAT->MET", target: "Hydrothermal Method" },
    { source: "NCA", relation: "MAT->MET", target: "SEM Imaging" },
    { source: "LiMn2O4", relation: "MAT->MET", target: "Sol-Gel Synthesis" },

    // MAT -> DATA
    { source: "LiCoO2", relation: "MAT->DATA", target: "Capacity: 170 mAh/g" },
    { source: "NMC811", relation: "MAT->DATA", target: "Capacity: 200 mAh/g" },
    { source: "LiFePO4", relation: "MAT->DATA", target: "Cycle Life: >1000 cycles" },
    { source: "LiFePO4", relation: "MAT->DATA", target: "Nominal Voltage: 3.2 V" },
    { source: "NCA", relation: "MAT->DATA", target: "Energy Density: 600 Wh/kg" },

    // DATA -> ATTR
    { source: "Capacity: 200 mAh/g", relation: "DATA->ATTR", target: "High energy density" },
    { source: "Cycle Life: >1000 cycles", relation: "DATA->ATTR", target: "Long cycle life" },
    { source: "Nominal Voltage: 3.2 V", relation: "DATA->ATTR", target: "Improved safety" },

    // DATA -> CON
    { source: "Capacity: 170 mAh/g", relation: "DATA->CON", target: "Current Rate: 0.1C" },
    { source: "Cycle Life: >1000 cycles", relation: "DATA->CON", target: "Room Temperature" },
    { source: "Energy Density: 600 Wh/kg", relation: "DATA->CON", target: "Temperature: 25 °C" }
  ]
  
  // 关系类型及其可能的连接 (这部分现在可以注释掉或删除，因为我们用预定义关系)
  /*
  relationTypes: {
    "DATA->ATTR": ["shows", "implies", "indicates"],
    "MAT->APL": ["used for", "applied in", "suitable for"],
    "MAT->ATTR": ["has", "exhibits", "possesses"],
    "MAT->DSC": ["described as", "has structure", "characterized by"],
    "MAT->MET": ["synthesized by", "characterized by", "analyzed using"],
    "DATA->CON": ["measured under", "valid at", "obtained at"],
    "MAT->DATA": ["shows", "exhibits", "delivers"]
  }
  */
};

const WorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<UserData | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [selectedText, setSelectedText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfPanelWidth, setPdfPanelWidth] = useState(50); // 默认50%宽度
  const workspaceRef = useRef<HTMLDivElement>(null);
  const resizerRef = useRef<HTMLDivElement>(null);
  const isResizing = useRef(false);
  const [lastExtractedEntities, setLastExtractedEntities] = useState<Array<{type: string, name: string}>>([]);
  const [lastExtractedRelations, setLastExtractedRelations] = useState<Array<{head: string, relation: string, tail: string}>>([]);
  const [extractedEntities, setExtractedEntities] = useState<Entities | null>(null);
  
  const [extractedRelations, setExtractedRelations] = useState<{
    source: string;
    relation: string;
    target: string;
  }[]>([]);

  // 添加新的状态
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [processingState, setProcessingState] = useState<'idle' | 'processing' | 'completed'>('idle');
  const [progressValue, setProgressValue] = useState(0);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [showGraph, setShowGraph] = useState(false);

  // 添加状态管理PDF查看器和聊天面板的坍塌状态
  const [isPdfCollapsed, setIsPdfCollapsed] = useState(false);
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);
  // 添加状态保存折叠前的宽度
  const [prevPdfPanelWidth, setPrevPdfPanelWidth] = useState<number | null>(null);
  
  // 获取用户数据和任务历史
  useEffect(() => {
    const userData = localStorage.getItem("currentUser");
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      navigate("/auth");
    }
    
    // 加载任务历史
    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) {
      const parsedTasks = JSON.parse(savedTasks);
      const formattedTasks = parsedTasks.map((task: any) => ({
        ...task,
        date: new Date(task.date),
        messages: task.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }));
      setTasks(formattedTasks);
      
      // 如果有任务，设置最新的一个为活动任务
      if (formattedTasks.length > 0) {
        const latestTask = formattedTasks[0];
        setActiveTaskId(latestTask.id);
        setMessages(latestTask.messages);
        
        // 如果任务有关联文件，加载该文件
        if (latestTask.fileInfo) {
          setFilePreviewUrl(latestTask.fileInfo.url);
          setUploadedFile({
            name: latestTask.fileInfo.name,
            type: "application/pdf",
            size: 0,
            lastModified: latestTask.date.getTime(),
            text: () => Promise.resolve(""),
            slice: () => new Blob(),
            stream: () => new ReadableStream(),
            arrayBuffer: () => Promise.resolve(new ArrayBuffer(0))
          } as File);
        }
      }
    }
  }, [navigate]);

  // 保存任务到localStorage
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem("tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  // 当消息更新时，更新活动任务
  useEffect(() => {
    if (activeTaskId) {
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === activeTaskId 
            ? { ...task, messages } 
            : task
        )
      );
    }
  }, [messages, activeTaskId]);

  // 用户登出
  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/auth");
  };

  // 更新处理文件上传的函数
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (file.type !== "application/pdf") {
      toast.error("请上传PDF格式的文件");
      return;
    }

    // 显示加载中提示
    const loadingToast = toast.loading("正在处理PDF文件...");

    try {
      // 创建文件URL
      const fileUrl = URL.createObjectURL(file);
      
      // 使用文件名作为任务名称（去除扩展名）
      const fileName = file.name.replace('.pdf', '');
      
      // 检查是否有活动任务
      if (!activeTaskId) {
        // 如果没有活动任务，创建新任务
        const newTaskId = await createNewTask(fileName);
        // 更新任务文件信息
        updateTaskFile(newTaskId, {
          name: file.name,
          url: fileUrl,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified
        });
      } else {
        // 在当前任务中更新文件
        updateTaskFile(activeTaskId, {
          name: file.name,
          url: fileUrl,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified
        });
        
        // 如果当前任务是空白任务（名称为"新建任务"），则更新任务名称为文件名
        const currentTask = tasks.find(task => task.id === activeTaskId);
        if (currentTask && currentTask.title === "新任务") {
          handleRenameTask(activeTaskId, fileName);
        }
      }

      // 更新状态
      setUploadedFile(file);
      setFilePreviewUrl(fileUrl);
      
      // 显示成功提示
      toast.success("PDF文件上传成功", {
        id: loadingToast
      });
      
      // 自动生成文档摘要
      setTimeout(() => {
        generateSummary();
      }, 500);
    } catch (error) {
      console.error("文件处理错误:", error);
      toast.error("文件处理失败，请重试", {
        id: loadingToast
      });
    }
  };

  // 修改addMessage函数，支持添加图表数据
  const addMessage = (
    text: string, 
    isUser: boolean, 
    isLoading: boolean = false, 
    actions?: {label: string, onClick: () => void}[],
    chartData?: {
      type: 'entity' | 'relation' | 'graph';
      data: any;
    }
  ) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date(),
      isLoading,
      actions,
      chartData
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage.id;
  };

  // 更新消息
  const updateMessage = (id: string, text: string, isLoading: boolean = false) => {
    setMessages(prevMessages => 
      prevMessages.map(msg => 
        msg.id === id 
          ? { ...msg, text, isLoading } 
          : msg
      )
    );
  };

  // 生成摘要
  const generateSummary = async () => {
    // 即使没有文件，也可以生成摘要
    setIsGenerating(true);
    
    // 显示加载提示
    toast.loading("正在生成文档摘要...", {
      id: "summary-generation",
    });

    // 创建新的消息
    const messageId = addMessage("正在分析文档内容，生成摘要中...", false, true);
    
    // 模拟API调用延迟
    setTimeout(() => {
      // 模拟摘要结果
      const summary = `# 文档摘要：${uploadedFile?.name || '锂电池材料研究综述'}

## 概览
这是一份关于锂电池材料研究的技术报告，主要涵盖了正极材料、电解质和负极材料的最新进展。

## 主要内容
- 介绍了多种高能量密度正极材料，包括层状氧化物、尖晶石和橄榄石结构材料
- 详细描述了固态电解质的研究进展和挑战
- 探讨了硅基和锂金属负极的应用前景
- 分析了材料性能与电池循环寿命之间的关系

## 关键发现
1. 镍钴锰三元材料(NCM)和镍钴铝三元材料(NCA)在高能量密度应用中表现优异
2. 通过掺杂和表面修饰可以显著提高材料的稳定性和循环性能
3. 固态电解质有望解决安全性问题，但离子导电率和界面问题仍是挑战

## 建议
- 加强对高电压电解液添加剂的研究
- 优化电极/电解质界面设计
- 关注材料的稳定性和可靠性评估
- 发展绿色、可持续的材料制备工艺`;

      // 模拟渐进式响应
      let currentText = "";
      const lines = summary.split('\n');
      
      const updateProgress = async (index: number) => {
        if (index >= lines.length) {
          updateMessage(messageId, summary, false);
          setIsGenerating(false);
          
          // 关闭加载提示
          toast.dismiss("summary-generation");
          toast.success("摘要生成完成", { duration: 3000 });
          
          // 添加使用提示
          setTimeout(() => {
            addMessage("摘要生成完毕。您可以通过在PDF中选中文本后使用悬浮工具栏或右键菜单进行翻译、实体识别或关系抽取等操作，也可以在聊天框中提问关于文档内容的问题。", false);
          }, 1000);
          
          return;
        }
        
        currentText += lines[index] + '\n';
        updateMessage(messageId, currentText, true);
        
        const delay = lines[index].startsWith('#') ? 500 : 
                     lines[index].startsWith('-') ? 300 : 
                     lines[index].trim() === '' ? 100 : 200;
                     
        setTimeout(() => updateProgress(index + 1), delay);
      };
      
      updateProgress(0);
    }, 2000);
  };

  // 发送消息
  const handleSendMessage = (message: string) => {
    if (isGenerating) return;
    
    addMessage(message, true);
    
    setTimeout(async () => {
      setIsGenerating(true);
      setInputMessage("");
      const messageId = addMessage("思考中...", false, true);
      
      // 模拟LLM响应
      const mockResponses = {
        // ... existing code ...
      };
      
      // 根据消息内容匹配响应模板
      // ... existing code ...
    }, 500);
  };

  // 任务选择处理
  const handleTaskClick = (taskId: string) => {
    // 查找并设置选中的任务
    const selectedTask = tasks.find(task => task.id === taskId);
    if (selectedTask) {
      setActiveTaskId(taskId);
      setMessages(selectedTask.messages);
      
      // 如果任务有关联文件，加载该文件
      if (selectedTask.fileInfo) {
        setFilePreviewUrl(selectedTask.fileInfo.url);
        setUploadedFile({
          name: selectedTask.fileInfo.name,
          type: "application/pdf",
          size: 0,
          lastModified: selectedTask.date.getTime(),
          text: () => Promise.resolve(""),
          slice: () => new Blob(),
          stream: () => new ReadableStream(),
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(0))
        } as File);
      } else {
        setFilePreviewUrl(null);
        setUploadedFile(null);
      }
    }
  };

  // 创建新任务
  const createNewTask = async (title: string) => {
    const newTaskId = Date.now().toString();
    const newTask: Task = {
      id: newTaskId,
      title,
      date: new Date(),
      messages: []
    };
    
    setTasks(prev => [newTask, ...prev]);
    setActiveTaskId(newTaskId);
    setMessages([]);
    setFilePreviewUrl(null);
    setUploadedFile(null);
    
    localStorage.setItem("tasks", JSON.stringify(tasks));
    
    return newTaskId;
  };

  // 处理文本选择
  const handleTextSelect = (text: string) => {
    setSelectedText(text);
  };

  // 处理文本搜索
  const handleTextSearch = (text: string) => {
    if (isGenerating) return;
    
    addMessage(`我想了解文档中关于 "${text}" 的内容`, true);
    
    setTimeout(async () => {
      setIsGenerating(true);
      const messageId = addMessage("正在分析相关内容...", false, true);
      
      setTimeout(async () => {
        const response = `文档中关于 "${text}" 的内容分析如下：

该关键词在文档中出现了7次，主要集中在第4节和第5节。

在第4节中，作者详细阐述了${text}在材料性能中的关键作用，指出它与材料的${uploadedFile?.name.includes("nano") ? "表面活性" : "电子结构"}密切相关。

在第5节中，研究团队通过实验验证了不同${text}状态下材料表现出的差异，并提出了一个理论模型来解释这一现象。

这一发现对于理解${uploadedFile?.name.includes("nano") ? "纳米材料" : "能源材料"}的基本性质和应用前景有重要意义。`;

        // 模拟流式响应
        let currentText = "";
        const lines = response.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
          currentText += lines[i] + '\n';
          updateMessage(messageId, currentText, true);
          await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 700));
        }
        
        updateMessage(messageId, response, false);
        setIsGenerating(false);
      }, 1000);
    }, 500);
  };

  // 处理文本翻译
  const handleTextTranslate = (text: string) => {
    if (!text) {
      toast.error("请选择需要翻译的文本");
      return;
    }
    
    if (isGenerating) return;
    
    // 显示加载提示
    toast.loading("正在翻译文本...", {
      id: "text-translation",
    });
    
    addMessage(`请翻译以下内容: "${text}"`, true);
    
    setTimeout(async () => {
      setIsGenerating(true);
      const messageId = addMessage("正在翻译...", false, true);
      
      setTimeout(async () => {
        // 构建翻译结果
        // 英文到中文的翻译
        let translatedText = "";
        if (text.match(/[a-zA-Z]/)) {
          translatedText = text.includes("material") ? text.replace(/material/g, "材料") : "这是翻译后的中文内容";
        } else {
          // 中文到英文的翻译
          translatedText = text.includes("材料") ? text.replace(/材料/g, "material") : "This is the translated English content";
        }
        
        const response = `**原文**:\n\n${text}\n\n**翻译**:\n\n${translatedText}`;
        
        // 按字符一个一个地添加，模拟打字效果
        let currentText = response.split("\n\n").slice(0, 2).join("\n\n") + "\n\n";
        const parts = [currentText, translatedText];
        
        updateMessage(messageId, currentText, true);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 第二部分（一个字符一个字符地添加）
        const translationText = parts[1];
        for (let i = 0; i < translationText.length; i++) {
          currentText += translationText[i];
          updateMessage(messageId, parts[0] + "\n\n" + currentText, true);
          await new Promise(resolve => setTimeout(resolve, 20 + Math.random() * 80));
        }
        
        updateMessage(messageId, response, false);
        setIsGenerating(false);
        
        // 关闭加载提示
        toast.dismiss("text-translation");
        toast.success("翻译完成", { duration: 2000 });
      }, 1000);
    }, 500);
  };

  // 随机生成实体子集
  const getRandomSubset = (array: string[], min: number, max: number) => {
    const count = Math.floor(Math.random() * (max - min + 1)) + min;
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  // 处理实体识别 - 更新为使用新数据和类型
  const handleEntityExtraction = async (text: string) => {
    setProcessingState('processing');
    setProgressValue(0);
    addMessage(`Analyzing text for entities: "${text.substring(0, 50)}..."`, true);

    // 模拟处理进度
    for (let i = 0; i < 5; i++) {
      setProgressValue((i + 1) * 20);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // 生成模拟实体数据
    const materials = mockCathodeData.materials
    const methods = mockCathodeData.methods
    const applications = mockCathodeData.applications
    const descriptors = mockCathodeData.descriptors
    const quantitativeData = mockCathodeData.quantitativeData
    const conditions = mockCathodeData.conditions
    const attributes = mockCathodeData.attributes

    const entities: Entities = {
      MAT: materials,
      MET: methods,
      APL: applications,
      DSC: descriptors,
      DATA: quantitativeData,
      CON: conditions,
      ATTR: attributes
    };
    setExtractedEntities(entities); // 保存提取的实体

    // 准备图表数据
    const entityTypes = Object.keys(newNodeTypeLabels);
    const pieChartData = {
      labels: entityTypes.map(type => newNodeTypeLabels[type as keyof typeof newNodeTypeLabels]),
      datasets: [{
        data: entityTypes.map(type => entities[type]?.length || 0),
        backgroundColor: entityTypes.map(type => newNodeColors[type as keyof typeof newNodeColors]),
      }]
    };

    const barChartData = {
      labels: entityTypes.map(type => newNodeTypeLabels[type as keyof typeof newNodeTypeLabels]),
      datasets: [{
        label: 'Count',
        data: entityTypes.map(type => entities[type]?.length || 0),
        backgroundColor: entityTypes.map(type => newNodeColors[type as keyof typeof newNodeColors]),
      }]
    };

    const tableData = entityTypes.map(type => ({
      category: newNodeTypeLabels[type as keyof typeof newNodeTypeLabels],
      entities: entities[type] || [],
      color: newNodeColors[type as keyof typeof newNodeColors],
      count: entities[type]?.length || 0
    })).filter(row => row.count > 0); // 只显示有实体的类别

    const chartData = {
      type: 'entity' as const,
      data: { pieData: pieChartData, barData: barChartData, tableData }
    };

    // 构造Markdown消息
    let markdownText = "**Entity Recognition Complete:**\n\n";
    tableData.forEach(row => {
      markdownText += `- **${row.category} (${row.count}):** ${row.entities.join(', ')}\n`;
    });

    addMessage(
      markdownText,
      false,
      false,
      [{ label: 'Extract Relations', onClick: () => handleRelationExtraction() }],
      chartData
    );

    setProcessingState('completed');
    setProgressValue(100);
  };

  // 处理关系抽取 - 更新为使用预定义数据并过滤
  const handleRelationExtraction = async () => { 
    if (!extractedEntities) {
      toast.error("Please perform entity extraction first.");
      return;
    }
    
    setProcessingState('processing');
    setProgressValue(0);
    addMessage(`Analyzing relationships between extracted entities...`, true);

    // 模拟处理时间
    await new Promise(resolve => setTimeout(resolve, 500)); 

    // 获取当前提取的所有实体的集合，用于快速查找
    const currentEntitiesSet = new Set<string>();
    Object.values(extractedEntities).forEach(list => {
      if (list) {
        list.forEach(entity => currentEntitiesSet.add(entity));
      }
    });

    // // 过滤预定义的 Mock 关系
    // const filteredRelations = mockCathodeData.relationships.filter(rel => 
    //   currentEntitiesSet.has(rel.source) && currentEntitiesSet.has(rel.target)
    // );

    // 使用所有过滤后的关系，移除数量限制
    const relations: RelationData[] = mockCathodeData.relationships; 

    setExtractedRelations(relations);
    console.log("extractedRelations:"+JSON.stringify(extractedRelations));
    
    // --- 关系图表数据准备逻辑保持不变 --- 
    const relationCounts: { [key: string]: number } = {};
    relations.forEach(rel => {
      relationCounts[rel.relation] = (relationCounts[rel.relation] || 0) + 1;
    });
    const relationLabels = Object.keys(relationCounts);
    const relationPieData = {
      labels: relationLabels,
      datasets: [{
        data: relationLabels.map(label => relationCounts[label]),
        backgroundColor: relationLabels.map((_, i) => `hsl(${i * (360 / Math.max(1, relationLabels.length))}, 70%, 60%)`) // 避免除以0
      }]
    };

    const relationChartData = {
      type: 'relation' as const,
      data: { pieData: relationPieData, relations }
    };

    // --- 构造 Markdown 消息逻辑保持不变 --- 
    let markdownRelationText = `**Relation Extraction Complete:** Found ${relations.length} relevant relationships based on extracted entities.\n\n`;

    addMessage(
      markdownRelationText,
      false,
      false,
      [{ label: 'Build Knowledge Graph', onClick: () => handleBuildKnowledgeGraph() }],
      relationChartData
    );

    setProcessingState('completed');
    setProgressValue(100); // 直接完成进度
  };

  // 构建知识图谱 - 使用 extractedRelations 构建节点和链接
  const handleBuildKnowledgeGraph = () => {
    const relations: RelationData[] = mockCathodeData.relationships; 
    // setExtractedRelations(relations);
    // console.log("relations:"+JSON.stringify(relations));
    
    // console.log("extractedRelations:"+JSON.stringify(extractedRelations));
    // console.log("extractedEntities:"+JSON.stringify(extractedEntities));
    if (!extractedEntities || !relations) {
      toast.error("No relations found to build the graph.");
      setProcessingState('idle'); // 重置状态
      return;
    }
    
    setProcessingState('processing');
    setProgressValue(0);
    addMessage("Building knowledge graph from extracted relations...", true);

    (async () => {
      for (let i = 0; i < 3; i++) { // 缩短模拟时间
        setProgressValue((i + 1) * 33);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      const nodes: GraphNode[] = [];
      const nodeIds = new Set<string>();
      
      // 创建一个从实体名称到类型的反向查找映射
      const entityTypeMap = new Map<string, keyof typeof newNodeColors>();
      Object.entries(extractedEntities).forEach(([type, entityList]) => {
        if (entityList) {
          entityList.forEach(name => {
            entityTypeMap.set(name, type as keyof typeof newNodeColors);
          });
        }
      });

      // 遍历关系，创建节点
      relations.forEach(rel => {
        const sourceName = rel.source;
        const targetName = rel.target;

        // 添加源节点 (如果不存在)
        if (!nodeIds.has(sourceName)) {
          const type = entityTypeMap.get(sourceName) || 'MAT'; // 默认类型以防万一
          nodes.push({
            id: sourceName,
            name: sourceName,
            type: type,
            val: type === 'MAT' ? 3 : type === 'DATA' ? 2.5 : 2, 
            color: newNodeColors[type]
          });
          nodeIds.add(sourceName);
        }

        // 添加目标节点 (如果不存在)
        if (!nodeIds.has(targetName)) {
          const type = entityTypeMap.get(targetName) || 'ATTR'; // 默认类型以防万一
          nodes.push({
            id: targetName,
            name: targetName,
            type: type,
            val: type === 'MAT' ? 3 : type === 'DATA' ? 2.5 : 2, 
            color: newNodeColors[type]
          });
          nodeIds.add(targetName);
        }
      });
      
      // 使用 extractedRelations 作为链接
      const links: GraphLink[] = relations.map(rel => ({
        source: rel.source,
        target: rel.target,
        relation: rel.relation
      })); 

      const newGraphData = { nodes, links };
      setGraphData(newGraphData);
      console.log("Graph Data Nodes:", nodes.length, "Links:", links.length);

      const chartData = {
        type: 'graph' as const,
        data: newGraphData
      };

      addMessage(
        `Knowledge graph built with ${nodes.length} nodes and ${links.length} relations.`, 
        false, 
        false,
        [{ 
          label: 'Export Graph (Coming Soon)', 
          onClick: () => toast.success("Knowledge graph export feature coming soon!") 
        }],
        chartData
      );

      setProcessingState('completed');
      setProgressValue(100);
    })();
  };

  // 处理PDF面板收起/展开
  const handlePdfCollapse = (collapsed: boolean) => {
    setIsPdfCollapsed(collapsed);
    if (collapsed) {
      // 如果收起PDF面板，确保聊天面板展开并占据100%宽度
      setIsChatCollapsed(false);
      // 保存当前PDF宽度以便展开时恢复
      setPrevPdfPanelWidth(pdfPanelWidth);
    } else {
      // 展开PDF面板时恢复之前的宽度
      if (prevPdfPanelWidth) {
        setPdfPanelWidth(prevPdfPanelWidth);
      }
    }
  };
  
  // 处理聊天面板收起/展开
  const handleChatCollapse = (collapsed: boolean) => {
    setIsChatCollapsed(collapsed);
    if (collapsed) {
      // 如果收起聊天面板，确保PDF面板展开并占据100%宽度
      setIsPdfCollapsed(false);
      // 保存当前PDF宽度以便展开时恢复
      setPrevPdfPanelWidth(pdfPanelWidth);
    } else {
      // 展开聊天面板时恢复之前的宽度
      if (prevPdfPanelWidth) {
        setPdfPanelWidth(prevPdfPanelWidth);
      }
    }
  };

  // 处理开始调整大小
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isResizing.current) return;
    
    // 如果任一面板处于收起状态，则不允许调整大小
    if (isPdfCollapsed || isChatCollapsed) return;
    
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // 处理鼠标移动调整大小
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    
    const container = workspaceRef.current;
    if (!container) return;
    
    const containerWidth = container.clientWidth;
    let newPdfWidth = (e.clientX / containerWidth) * 100;
    
    // 限制面板最小宽度为20%，最大宽度为80%
    newPdfWidth = Math.max(20, Math.min(80, newPdfWidth));
    
    setPdfPanelWidth(newPdfWidth);
  }, []);
  
  // 处理鼠标松开结束调整大小
  const handleMouseUp = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);

  // 清除聊天
  const clearChat = () => {
    if (activeTaskId) {
      // 清除当前任务的消息
      setMessages([]);
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === activeTaskId 
            ? { ...task, messages: [] }
            : task
        )
      );
      addMessage("聊天已清除。您可以开始新的对话。", false);
    }
  };
  
  // 清除文件
  const clearFile = () => {
    if (activeTaskId) {
      // 移除当前任务的文件
      setUploadedFile(null);
      setFilePreviewUrl(null);
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === activeTaskId 
            ? { ...task, fileInfo: undefined }
            : task
        )
      );
      addMessage("文件已移除。您可以上传新的文件进行分析。", false);
    }
  };
  
  // 任务删除
  const handleDeleteTask = (taskId: string) => {
    // 如果删除的是当前活动任务，需要设置新的活动任务
    if (taskId === activeTaskId) {
      const remainingTasks = tasks.filter(task => task.id !== taskId);
      if (remainingTasks.length > 0) {
        setActiveTaskId(remainingTasks[0].id);
        setMessages(remainingTasks[0].messages);
         
        // 更新文件预览
        if (remainingTasks[0].fileInfo) {
          setFilePreviewUrl(remainingTasks[0].fileInfo.url);
          setUploadedFile({
            name: remainingTasks[0].fileInfo.name,
            type: "application/pdf",
            size: 0,
            lastModified: remainingTasks[0].date.getTime(),
            text: () => Promise.resolve(""),
            slice: () => new Blob(),
            stream: () => new ReadableStream(),
            arrayBuffer: () => Promise.resolve(new ArrayBuffer(0))
          } as File);
        } else {
          setFilePreviewUrl(null);
          setUploadedFile(null);
        }
      } else {
        setActiveTaskId(null);
        setMessages([]);
        setFilePreviewUrl(null);
        setUploadedFile(null);
      }
    }
    
    // 从任务列表中移除该任务
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  };

  // 任务重命名
  const handleRenameTask = (taskId: string, newTitle: string) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId 
          ? { ...task, title: newTitle } 
          : task
      )
    );
  };

  // 添加更新任务文件信息的函数
  const updateTaskFile = (taskId: string, fileInfo: {
    name: string;
    url: string;
    size: number;
    type: string;
    lastModified: number;
  }) => {
    // 更新当前任务的文件信息
    setTasks(prevTasks => {
      const updatedTasks = prevTasks.map(task => {
        if (task.id === taskId) {
          return {
            ...task,
            fileInfo: {
              name: fileInfo.name,
              url: fileInfo.url
            }
          };
        }
        return task;
      });
      
      // 更新本地存储
      localStorage.setItem("tasks", JSON.stringify(updatedTasks));
      
      return updatedTasks;
    });
    
    // 更新文件预览URL和上传的文件
    setFilePreviewUrl(fileInfo.url);
    setUploadedFile(new File([], fileInfo.name, {
      type: fileInfo.type,
      lastModified: fileInfo.lastModified
    }));
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* 侧边栏 */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <Sidebar
            user={user}
            tasks={tasks}
            activeTaskId={activeTaskId}
            onTaskClick={handleTaskClick}
            onCreateTask={() => createNewTask("新任务")}
            onLogout={handleLogout}
            onClose={() => setSidebarOpen(false)}
            onDeleteTask={handleDeleteTask}
            onRenameTask={handleRenameTask}
          />
        )}
      </AnimatePresence>

      {/* 主内容区 */}
      <div className={`flex-1 flex flex-col h-full ${sidebarOpen ? 'ml-72' : ''} transition-all duration-300`}>
        {/* 顶部导航 */}
        <header className="h-14 border-b border-border flex items-center px-4 bg-card/80 backdrop-blur-sm">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="w-8 h-8 mr-2 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <motion.h1 
            className="text-xl font-medium"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            材料科学文档分析助手
          </motion.h1>
        </header>

        {/* 内容区域 */}
        <div ref={workspaceRef} className="flex-1 flex overflow-hidden">
          {/* PDF查看器 */}
          <div 
            style={{ 
              width: isPdfCollapsed ? '48px' : isChatCollapsed ? 'calc(100% - 48px)' : `${pdfPanelWidth}%`,
              transition: isResizing.current ? 'none' : 'width 0.3s ease'
            }}
            className="h-full relative"
          >
            <PDFViewer
              file={uploadedFile}
              fileUrl={filePreviewUrl}
              onClearFile={clearFile}
              onTextSelect={handleTextSelect}
              onTextSearch={handleTextSearch}
              onTextTranslate={handleTextTranslate}
              onEntityExtraction={handleEntityExtraction}
              onRelationExtraction={handleRelationExtraction}
              onRequestSummary={generateSummary}
              onFileUpload={handleFileUpload}
              isCollapsed={isPdfCollapsed}
              onCollapse={handlePdfCollapse}
            />
          </div>

          {/* 分隔线 - 仅当两个面板都展开时显示 */}
          {!isPdfCollapsed && !isChatCollapsed && (
            <div
              ref={resizerRef}
              className="w-1.5 bg-border hover:bg-primary/50 cursor-col-resize transition-colors relative flex items-center justify-center group"
              onMouseDown={handleResizeStart}
            >
              {/* 拖动指示器 */}
              <div className="absolute top-1/2 transform -translate-y-1/2 flex flex-col items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-2 h-10 rounded-full bg-muted-foreground/20 flex flex-col items-center justify-center gap-1 p-0.5">
                  {/* 左右箭头指示器 */}
                  <div className="w-0 h-0 border-t-2 border-b-2 border-r-0 border-l-4 border-transparent border-l-primary/70"></div>
                  <div className="w-0 h-0 border-t-2 border-b-2 border-l-0 border-r-4 border-transparent border-r-primary/70"></div>
                </div>
              </div>
            </div>
          )}

          {/* 聊天面板 */}
          <div 
            style={{ 
              width: isChatCollapsed ? '48px' : isPdfCollapsed ? 'calc(100% - 48px)' : `calc(100% - ${pdfPanelWidth}%)`,
              transition: isResizing.current ? 'none' : 'width 0.3s ease'
            }}
            className="h-full relative"
          >
            {/* 分析结果区域 */}
            {processingState !== 'idle' && (
              <div>
                {/* <div className="mb-4">
                  <h3 className="text-lg font-medium mb-2">
                    {analysisResult?.type === 'entity' ? '实体识别' : '关系抽取'}分析进度
                  </h3>
                  <div className="w-full bg-muted rounded-full h-2.5 mb-2">
                    <div 
                      className="bg-primary h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${progressValue}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {processingState === 'processing' ? '正在分析中...' : '分析完成'}
                  </p>
                </div> */}
                
                {/* 新增: 分析结果可视化图表 */}
                {processingState === 'completed' && analysisResult && (
                  <div className="p-4 border border-border rounded-lg bg-card mb-4 animate-fade-in">
                    {analysisResult.type === 'entity' ? (
                      <div>
                        <h3 className="text-lg font-medium mb-4">实体类型分布</h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {/* 饼图 */}
                          <div className="h-64 border border-border rounded-lg p-4 bg-white">
                            <Pie
                              data={analysisResult.data.pieData}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                  legend: {
                                    position: 'right',
                                  },
                                  title: {
                                    display: true,
                                    text: '实体类型分布'
                                  }
                                }
                              }}
                            />
                          </div>
                          
                          {/* 条形图 */}
                          <div className="h-64 border border-border rounded-lg p-4 bg-white">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={analysisResult.data.barData.labels.map((label: string, index: number) => ({
                                  name: label,
                                  count: analysisResult.data.barData.datasets[0].data[index]
                                }))}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar 
                                  dataKey="count" 
                                  name="数量" 
                                  fill="#8884d8" 
                                  background={{ fill: '#eee' }}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h3 className="text-lg font-medium mb-4">关系类型分布</h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {/* 饼图 */}
                          <div className="h-64 border border-border rounded-lg p-4 bg-white">
                            <Pie
                              data={analysisResult.data.pieData}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                  legend: {
                                    position: 'right',
                                  },
                                  title: {
                                    display: true,
                                    text: '关系类型分布'
                                  }
                                }
                              }}
                            />
                          </div>
                          
                          {/* 表格 */}
                          <div className="border border-border rounded-lg overflow-hidden bg-white h-64">
                            <div className="h-full overflow-auto">
                              <table className="w-full">
                                <thead className="bg-muted/50 sticky top-0">
                                  <tr>
                                    <th className="px-4 py-2 text-left">源实体</th>
                                    <th className="px-4 py-2 text-left">关系</th>
                                    <th className="px-4 py-2 text-left">目标实体</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {analysisResult.data.relations.slice(0, 10).map((rel: RelationData, index: number) => (
                                    <tr key={index} className="border-t border-border">
                                      <td className="px-4 py-2">{rel.source}</td>
                                      <td className="px-4 py-2">
                                        <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                                          {rel.relation}
                                        </span>
                                      </td>
                                      <td className="px-4 py-2">{rel.target}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            
            <ChatPanel
              messages={messages}
              inputMessage={inputMessage}
              setInputMessage={setInputMessage}
              onSendMessage={(e: React.FormEvent) => {
                e.preventDefault();
                if (!inputMessage.trim()) return;
                handleSendMessage(inputMessage);
              }}
              onClearChat={clearChat}
              isCollapsed={isChatCollapsed}
              onCollapse={handleChatCollapse}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspacePage; 