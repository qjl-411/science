import React, { useState, useRef, useEffect } from "react";
import { File as FileIcon, FileText, Upload, Search, Trash, Languages, BookOpen, Network, Copy, Clipboard, Info, HelpCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator
} from "../ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface PDFViewerProps {
  file: File | null;
  fileUrl: string | null;
  onClearFile: () => void;
  onTextSelect: (text: string) => void;
  onTextSearch: (text: string) => void;
  onTextTranslate: (text: string) => void;
  onEntityExtraction: (text: string) => void;
  onRelationExtraction: (text: string) => void;
  onRequestSummary: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isCollapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  file,
  fileUrl,
  onClearFile,
  onTextSelect,
  onTextSearch,
  onTextTranslate,
  onEntityExtraction,
  onRelationExtraction,
  onRequestSummary,
  onFileUpload,
  isCollapsed = false,
  onCollapse
}) => {
  const [selectedText, setSelectedText] = useState("");
  const [selectionPosition, setSelectionPosition] = useState<{ x: number; y: number } | null>(null);
  const [showSelectionToolbar, setShowSelectionToolbar] = useState(false);
  const [showCopyHint, setShowCopyHint] = useState(false);
  const [showInitialHint, setShowInitialHint] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const selectionToolbarRef = useRef<HTMLDivElement>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [temporaryMessage, setTemporaryMessage] = useState("");
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(false);

  // 触发文件选择器
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // 显示功能引导
  useEffect(() => {
    if (fileUrl && showInitialHint) {
      setTimeout(() => {
        showTemporaryMessage("提示：选择文本后按Ctrl+C可激活分析工具");
        setTimeout(() => {
          setShowInitialHint(false);
        }, 6000);
      }, 1500);
    }
  }, [fileUrl, showInitialHint]);

  // 用户首次选择文本时的引导
  useEffect(() => {
    if (selectedText && !hasInteracted && !showCopyHint) {
      setShowCopyHint(true);
      setHasInteracted(true);
      setTimeout(() => setShowCopyHint(false), 5000);
    }
  }, [selectedText, hasInteracted]);

  // 监听复制和键盘事件
  useEffect(() => {
    // 监听键盘事件以检测Ctrl+C
    const handleKeyDown = async (e: KeyboardEvent) => {
      // 检测Ctrl+C (Windows/Linux) 或 Command+C (Mac)
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        console.log("检测到Ctrl+C");
        
        // 延迟短暂时间以确保复制到剪贴板
        setTimeout(async () => {
          try {
            // 尝试从剪贴板读取文本
            const clipboardText = await navigator.clipboard.readText();
            
            if (clipboardText && clipboardText.trim()) {
              const trimmedText = clipboardText.trim();
              console.log("剪贴板文本:", trimmedText);
              
              // 保存选中的文本
              setSelectedText(trimmedText);
              onTextSelect(trimmedText);
              
              // 显示复制成功的提示
              setCopySuccess(true);
              setTimeout(() => setCopySuccess(false), 1500);
              
              // 尝试获取当前鼠标或选择区域的位置
              if (pdfContainerRef.current) {
                const containerRect = pdfContainerRef.current.getBoundingClientRect();
                
                // 获取当前选择范围
                const selection = window.getSelection();
                let posX, posY;
                
                if (selection && selection.rangeCount > 0) {
                  // 使用选择范围的位置
                  const range = selection.getRangeAt(0);
                  const rect = range.getBoundingClientRect();
                  posX = rect.left - containerRect.left + rect.width / 2;
                  posY = rect.top - containerRect.top - 10;
                } else {
                  // 使用鼠标位置或默认位置
                  const mouseEvent = window.event as MouseEvent | undefined;
                  posX = mouseEvent ? mouseEvent.clientX - containerRect.left : containerRect.width / 2;
                  posY = mouseEvent ? mouseEvent.clientY - containerRect.top - 50 : 100;
                }
                
                // 确保位置在可见范围内
                posX = Math.max(50, Math.min(containerRect.width - 50, posX));
                posY = Math.max(50, Math.min(containerRect.height - 50, posY));
                
                // 设置工具栏位置
                setSelectionPosition({ x: posX, y: posY });
                
                // 显示工具栏
                setShowSelectionToolbar(true);
                setIsToolbarVisible(true);
              }
            }
          } catch (err) {
            console.error("无法访问剪贴板:", err);
            // 如果无法访问剪贴板，尝试使用选择文本
            const selection = window.getSelection();
            if (selection && selection.toString().trim()) {
              const text = selection.toString().trim();
              setSelectedText(text);
              onTextSelect(text);
              
              // 显示工具栏
              if (pdfContainerRef.current && selection.rangeCount > 0) {
                const containerRect = pdfContainerRef.current.getBoundingClientRect();
                const range = selection.getRangeAt(0);
                const rect = range.getBoundingClientRect();
                
                setSelectionPosition({
                  x: rect.left - containerRect.left + rect.width / 2,
                  y: rect.top - containerRect.top - 10
                });
                
                setShowSelectionToolbar(true);
                setIsToolbarVisible(true);
              }
            } else {
              toast.error("无法获取选中的文本，请重新选择");
            }
          }
        }, 100);
      }
    };
    
    document.addEventListener("keydown", handleKeyDown);
    
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onTextSelect]);

  // 处理PDF元素内的文本选择
  const handleTextSelect = () => {
    setTimeout(() => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim() !== "") {
        const text = selection.toString().trim();
        setSelectedText(text);
        onTextSelect(text);
        
        // 显示提示用户按Ctrl+C的消息
        if (!hasInteracted) {
          setShowCopyHint(true);
          setTimeout(() => setShowCopyHint(false), 5000);
        }
      }
    }, 50);
  };

  // 点击外部区域时隐藏工具栏
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectionToolbarRef.current && 
        !selectionToolbarRef.current.contains(event.target as Node) &&
        isToolbarVisible
      ) {
        setShowSelectionToolbar(false);
        setIsToolbarVisible(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isToolbarVisible]);

  // 复制选中文本
  const handleCopyText = () => {
    if (selectedText) {
      navigator.clipboard.writeText(selectedText)
        .then(() => {
          // 显示复制成功提示
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 1500);
          setShowSelectionToolbar(false);
          setIsToolbarVisible(false);
        })
        .catch(err => {
          console.error("Could not copy text: ", err);
          toast.error("复制文本失败，请重试");
        });
    }
  };

  // 处理各种文本操作
  const handleTranslate = () => {
    onTextTranslate(selectedText);
    setShowSelectionToolbar(false);
    setIsToolbarVisible(false);
    showTemporaryMessage("开始翻译选中文本...");
  };

  // 处理实体识别
  const handleEntityExtraction = () => {
    if (selectedText) {
      // 触发实体识别并传递选中文本和关联信息
      onEntityExtraction(selectedText);
      
      // 关闭工具栏
      setShowSelectionToolbar(false);
      setIsToolbarVisible(false);
      
      // 显示成功提示
      showTemporaryMessage("已启动实体识别处理...");
    } else {
      // 如果没有选中文本，显示提示
      toast.error("请先选择文本后再进行实体识别");
    }
  };

  // 处理关系抽取
  const handleRelationExtraction = () => {
    if (selectedText) {
      // 触发关系抽取并传递选中文本和关联信息
      onRelationExtraction(selectedText);
      
      // 关闭工具栏
      setShowSelectionToolbar(false);
      setIsToolbarVisible(false);
      
      // 显示成功提示
      showTemporaryMessage("已启动关系抽取处理...");
    } else {
      // 如果没有选中文本，显示提示
      toast.error("请先选择文本后再进行关系抽取");
    }
  };

  // 显示临时消息函数
  const showTemporaryMessage = (message: string) => {
    setCopySuccess(true);
    setTemporaryMessage(message);
    setTimeout(() => {
      setCopySuccess(false);
      setTemporaryMessage("");
    }, 2000);
  };

  // 显示使用帮助
  const showHelp = () => {
    toast(
      <div className="text-sm">
        <p className="font-semibold mb-1">PDF阅读器使用指南:</p>
        <ol className="list-decimal pl-4 space-y-1">
          <li>选择PDF文本</li>
          <li>按Ctrl+C复制</li>
          <li>选择分析功能: 翻译/实体识别/关系抽取</li>
        </ol>
      </div>,
      {
        duration: 8000,
        icon: '📚',
      }
    );
  };

  // 加载PDF时处理事件
  const handlePdfLoad = () => {
    setIsPdfLoading(false);
    setLoadingError(null);
    
    // 显示文件加载成功提示
    showTemporaryMessage("PDF文件加载成功！选择文本开始分析");
  };

  const handlePdfError = () => {
    setIsPdfLoading(false);
    setLoadingError("PDF加载失败，请尝试重新上传或使用其他格式");
  };

  // 处理收起/展开切换
  const toggleCollapse = () => {
    if (onCollapse) {
      onCollapse(!isCollapsed);
    }
  };

  return (
    <div className={`flex flex-col h-full transition-all duration-300 relative ${isCollapsed ? 'w-12' : 'w-full'}`}>
      {/* 收起/展开按钮 */}
      <button
        onClick={toggleCollapse}
        className="absolute -right-3 top-1/2 transform -translate-y-1/2 z-10 bg-card border border-border shadow-md rounded-full p-1.5 hover:bg-muted hover:scale-110 transition-all duration-200"
        aria-label={isCollapsed ? "展开" : "收起"}
      >
        <div className={`
          w-0 h-0 
          ${isCollapsed 
            ? "border-t-4 border-b-4 border-r-0 border-l-6 border-transparent border-l-primary" 
            : "border-t-4 border-b-4 border-l-0 border-r-6 border-transparent border-r-primary"
          }
          transition-all duration-200
        `} />
      </button>

      {isCollapsed ? (
        // 收起状态
        <div className="flex flex-col h-full items-center justify-center gap-4 py-4">
          {file ? (
            <>
              <FileText className="h-5 w-5 text-primary" />
              <button
                onClick={toggleCollapse}
                className="writing-mode-vertical-rl text-xs text-muted-foreground rotate-180"
              >
                {file.name.length > 15 ? file.name.substring(0, 15) + '...' : file.name}
              </button>
            </>
          ) : (
            <button
              onClick={triggerFileInput}
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
            >
              <Upload className="h-5 w-5" />
            </button>
          )}
        </div>
      ) : (
        // 展开状态
        <>
          {/* 顶部工具栏 */}
          <div className="flex items-center justify-between mb-3 bg-card rounded-lg p-2 shadow-sm">
            <div className="flex items-center">
              <FileText className="h-5 w-5 text-primary mr-2" />
              <h2 className="text-sm font-medium">
                {file ? file.name : "无文件"}
              </h2>
            </div>
            <div className="flex gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={triggerFileInput}
                      className="p-1.5 rounded-md hover:bg-muted transition-colors"
                      aria-label="上传PDF文件"
                    >
                      <Upload className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>上传PDF文件</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {file && (
                <>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={onRequestSummary}
                          className="p-1.5 rounded-md hover:bg-muted transition-colors"
                          aria-label="生成文档摘要"
                        >
                          <BookOpen className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>生成文档摘要</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={showHelp}
                          className="p-1.5 rounded-md hover:bg-muted transition-colors"
                          aria-label="使用帮助"
                        >
                          <HelpCircle className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>使用帮助</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={onClearFile}
                          className="p-1.5 rounded-md hover:bg-muted transition-colors"
                          aria-label="清除文件"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>清除文件</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </>
              )}
            </div>
          </div>

          {/* 文件内容或上传区域 */}
          {fileUrl ? (
            <div className="relative flex-1">
              <ContextMenu>
                <ContextMenuTrigger asChild>
                  <div 
                    ref={pdfContainerRef}
                    className="flex-1 bg-slate-50 rounded-lg border border-border overflow-hidden relative h-full"
                    onMouseUp={handleTextSelect}
                  >
                    {/* 使用object标签嵌入PDF，该元素可以直接渲染PDF并保持原生文本选择功能 */}
                    <object
                      data={fileUrl}
                      type="application/pdf"
                      className="w-full h-full"
                      onLoad={handlePdfLoad}
                      onError={handlePdfError}
                    >
                      <div className="w-full h-full flex items-center justify-center">
                        <p className="text-muted-foreground">
                          您的浏览器不支持直接预览PDF，请
                          <a href={fileUrl} className="text-primary ml-1" target="_blank" rel="noopener noreferrer">
                            下载文件
                          </a>
                          后查看。
                        </p>
                      </div>
                    </object>
                    
                    {/* 初始使用提示 */}
                    {showInitialHint && (
                      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-primary/10 shadow-md rounded-md py-3 px-4 z-50 flex items-center gap-3 border border-primary/30 animate-bounce-slow">
                        <Info className="h-5 w-5 text-primary flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-primary">快速开始使用</p>
                          <p className="text-xs text-primary/80 mt-1">
                            选中文本后按<kbd className="mx-1 px-1 py-0.5 bg-primary/20 rounded text-xs font-semibold">Ctrl+C</kbd>
                            进行分析
                          </p>
                        </div>
                        <button 
                          className="text-xs text-primary underline ml-2"
                          onClick={() => setShowInitialHint(false)}
                        >
                          了解
                        </button>
                      </div>
                    )}
                    
                    {/* 提示复制按钮，选中文本时显示 */}
                    {showCopyHint && (
                      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-card shadow-md rounded-md py-2 px-3 z-50 flex items-center gap-2 border border-border animate-appear">
                        <Clipboard className="h-4 w-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium">
                            按<kbd className="mx-1 px-1.5 py-0.5 bg-muted rounded text-xs font-semibold border border-border">Ctrl+C</kbd>
                            复制激活分析工具
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {/* 复制成功提示 */}
                    {copySuccess && (
                      <div className="absolute top-4 right-4 bg-green-100 text-green-800 shadow-md rounded-md py-2 px-3 z-50 flex items-center gap-2 border border-green-200 animate-appear">
                        <Copy className="h-4 w-4" />
                        <p className="text-sm">{temporaryMessage || "文本已复制！"}</p>
                      </div>
                    )}
                    
                    {isPdfLoading && (
                      <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                        <div className="text-center">
                          <div className="animate-spin h-8 w-8 border-4 border-primary border-r-transparent rounded-full mx-auto mb-3"></div>
                          <p className="text-muted-foreground">加载PDF中...</p>
                        </div>
                      </div>
                    )}
                    
                    {loadingError && (
                      <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                        <div className="text-center p-6 bg-card border border-border rounded-lg shadow-lg">
                          <p className="text-destructive mb-3">{loadingError}</p>
                          <button 
                            onClick={triggerFileInput}
                            className="bg-primary text-primary-foreground py-1.5 px-3 rounded-md text-sm hover:bg-primary/90 transition-colors"
                          >
                            重新上传
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </ContextMenuTrigger>
                <ContextMenuContent>
                  {selectedText ? (
                    <>
                      <ContextMenuItem onClick={handleCopyText}>
                        <Copy className="h-4 w-4 mr-2" />
                        复制文本
                      </ContextMenuItem>
                      <ContextMenuItem onClick={() => onTextSearch(selectedText)}>
                        <Search className="h-4 w-4 mr-2" />
                        搜索 "{selectedText.substring(0, 15)}..."
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem onClick={handleTranslate}>
                        <Languages className="h-4 w-4 mr-2" />
                        翻译文本
                      </ContextMenuItem>
                      <ContextMenuItem onClick={handleEntityExtraction}>
                        <FileIcon className="h-4 w-4 mr-2" />
                        实体识别
                      </ContextMenuItem>
                      <ContextMenuItem onClick={handleRelationExtraction}>
                        <Network className="h-4 w-4 mr-2" />
                        关系抽取
                      </ContextMenuItem>
                    </>
                  ) : (
                    <ContextMenuItem disabled>
                      <Info className="h-4 w-4 mr-2" />
                      请先选择文本
                    </ContextMenuItem>
                  )}
                </ContextMenuContent>
              </ContextMenu>

              {/* Ctrl+C后的悬浮工具栏 */}
              {showSelectionToolbar && selectionPosition && (
                <div
                  ref={selectionToolbarRef}
                  className="absolute bg-card shadow-lg rounded-md z-50 flex flex-col border border-border animate-float"
                  style={{
                    left: `${selectionPosition.x}px`,
                    top: `${selectionPosition.y - 40}px`,
                    transform: 'translateX(-50%)'
                  }}
                >
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-sm font-medium">选择操作</p>
                  </div>
                  <div className="p-2 flex flex-col gap-1">
                    <button
                      onClick={handleCopyText}
                      className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm w-full text-left"
                    >
                      <Copy className="h-4 w-4" />
                      复制文本
                    </button>
                    
                    <button
                      onClick={handleTranslate}
                      className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm w-full text-left"
                    >
                      <Languages className="h-4 w-4" />
                      翻译文本
                    </button>
                    
                    <button
                      onClick={handleEntityExtraction}
                      className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm w-full text-left"
                    >
                      <FileIcon className="h-4 w-4" />
                      实体识别
                    </button>
                    
                    <button
                      onClick={handleRelationExtraction}
                      className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm w-full text-left"
                    >
                      <Network className="h-4 w-4" />
                      关系抽取
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              onClick={triggerFileInput}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.classList.add('bg-secondary/70', 'border-primary/50');
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.classList.remove('bg-secondary/70', 'border-primary/50');
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.classList.remove('bg-secondary/70', 'border-primary/50');
                
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  const file = e.dataTransfer.files[0];
                  if (file.type === "application/pdf") {
                    // 创建一个合成事件对象模拟文件输入的onChange事件
                    const syntheticEvent = {
                      target: {
                        files: e.dataTransfer.files
                      }
                    } as React.ChangeEvent<HTMLInputElement>;
                    
                    onFileUpload(syntheticEvent);
                  } else {
                    toast.error("请上传PDF格式的文件");
                  }
                }
              }}
              className="flex-1 border-2 border-dashed border-muted rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/50 transition-all duration-300 animate-fade-in"
            >
              <FileIcon className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-muted-foreground font-medium">点击或拖放PDF文件到此处</p>
              <p className="text-sm text-muted-foreground mt-1">上传后将自动生成文档摘要</p>
              <p className="text-xs text-muted-foreground/70 mt-4 max-w-xs text-center">
                支持的功能: 文本选择、翻译、实体识别、关系抽取和知识图谱构建
              </p>
            </div>
          )}
        </>
      )}

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={onFileUpload}
        className="hidden"
      />
      
      {/* 添加动画样式 */}
      <style dangerouslySetInnerHTML={{ __html: `
        .animate-appear {
          animation: appear 0.2s ease-out;
        }

        .animate-float {
          animation: float 0.3s ease-out;
        }
        
        .animate-bounce-slow {
          animation: bounce 2s infinite;
        }
        
        .writing-mode-vertical-rl {
          writing-mode: vertical-rl;
        }

        @keyframes appear {
          from {
            opacity: 0;
            transform: translateY(-10px) translateX(-50%);
          }
          to {
            opacity: 1;
            transform: translateY(0) translateX(-50%);
          }
        }

        @keyframes float {
          from {
            opacity: 0;
            transform: translateY(10px) translateX(-50%) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) translateX(-50%) scale(1);
          }
        }
        
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0) translateX(-50%);
          }
          50% {
            transform: translateY(-10px) translateX(-50%);
          }
        }
      `}} />
    </div>
  );
};

export default PDFViewer;