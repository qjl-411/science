import React, { useRef, useEffect, useState } from "react";
import { Trash, Send, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";
import { Pie } from 'react-chartjs-2';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import KnowledgeGraph from './KnowledgeGraph';

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  isLoading?: boolean;
  actions?: {
    label: string;
    onClick: () => void;
  }[];
  // 新增属性用于图表数据
  chartData?: {
    type: 'entity' | 'relation' | 'graph';
    data: any;
  };
}

interface ChatPanelProps {
  messages: ChatMessage[];
  inputMessage: string;
  setInputMessage: (message: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  onClearChat: () => void;
  isCollapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
}

// 创建打字机效果组件
const TypewriterText: React.FC<{ text: string; isComplete?: boolean }> = ({ text, isComplete = false }) => {
  const [displayedText, setDisplayedText] = React.useState("");
  const [currentIndex, setCurrentIndex] = React.useState(0);
  
  useEffect(() => {
    if (isComplete) {
      setDisplayedText(text);
      return;
    }
    
    const timer = setTimeout(() => {
      if (currentIndex < text.length) {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }
    }, 15); // 调整速度
    
    return () => clearTimeout(timer);
  }, [currentIndex, text, isComplete]);
  
  return (
    <p className="whitespace-pre-line">
      {displayedText}
      {!isComplete && currentIndex < text.length && (
        <span className="animate-blink">|</span>
      )}
    </p>
  );
};

// 渲染带Markdown格式的文本
const MarkdownText: React.FC<{ text: string }> = ({ text }) => {
  // 简单处理Markdown格式，包括标题、列表、粗体和表格
  const renderMarkdown = (content: string) => {
    // 替换表格
    content = content.replace(/\| ?(.*?) ?\|/g, '<table border="1" cellpadding="4"><tr><td>$1</td></tr></table>');
    content = content.replace(/<\/table><table border="1" cellpadding="4">/g, '');
    content = content.replace(/<tr><td>---<\/td>/g, '<tr style="border-top: 1px solid #ddd"><td></td>');
    
    // 替换标题
    content = content.replace(/## (.*?)\n/g, '<h2 class="text-xl font-bold my-2">$1</h2>');
    content = content.replace(/### (.*?)\n/g, '<h3 class="text-lg font-semibold my-2">$1</h3>');
    
    // 替换列表
    content = content.replace(/- (.*?)\n/g, '<li class="ml-4">$1</li>');
    
    // 替换粗体
    content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // 替换换行符
    content = content.replace(/\n/g, '<br/>');
    
    return content;
  };
  
  return (
    <div 
      className="markdown-content" 
      dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
    />
  );
};

// 新的实体类型和颜色定义 (从WorkspacePage同步)
const newNodeColors = {
  MAT: '#FF6384', // Material
  MET: '#FFCE56', // Method
  APL: '#4BC0C0', // Application
  DSC: '#9966FF', // Descriptor
  DATA: '#36A2EB', // Data
  CON: '#FF9F40', // Condition
  ATTR: '#50C878'  // Attribute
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

// 实体分析结果图表组件 - 更新以适配新数据
const EntityChartComponent: React.FC<{data: any}> = ({ data }) => {
  // 确保data存在且包含所需字段
  if (!data || !data.pieData || !data.barData || !data.tableData) {
    return <div className="mt-4 text-sm text-muted-foreground">Entity data is missing or incomplete.</div>;
  }

  return (
    <div className="mt-4 border border-border rounded-lg overflow-hidden bg-card/50 animate-fade-in w-full max-w-[150%]">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="font-medium text-sm">Entity Type Distribution</h3>
      </div>
      <div className="flex flex-nowrap gap-4 p-4 overflow-x-auto">
        {/* 饼图 */}
        <div className="h-80 min-w-[320px] border border-border rounded-lg p-3 bg-white">
          <Pie
            data={data.pieData} // pieData 结构已在 WorkspacePage 中适配
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'right',
                  labels: {
                    boxWidth: 12,
                    font: {
                      size: 10
                    }
                  }
                },
                title: {
                  display: true,
                  text: 'Entity Types',
                  font: {
                    size: 14
                  }
                }
              }
            }}
          />
        </div>
        
        {/* 条形图 */}
        <div className="h-80 min-w-[320px] border border-border rounded-lg p-3 bg-white">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              // barData 结构已在 WorkspacePage 中适配
              data={data.barData.labels.map((label: string, index: number) => ({
                name: label,
                count: data.barData.datasets[0].data[index]
              }))}
              margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{fontSize: 10}} />
              <YAxis tick={{fontSize: 10}} />
              <RechartsTooltip />
              <Legend wrapperStyle={{fontSize: 10}} />
              <Bar 
                dataKey="count" 
                name="Count" 
                // 使用 barData 中定义的颜色
                fill="#8884d8" // 保留默认颜色，实际颜色由 barData 控制
              > 
                {/* 为每个Bar分配颜色 */} 
                {data.barData.labels.map((label: string, index: number) => (
                  <div key={index} style={{ backgroundColor: data.barData.datasets[0].backgroundColor[index] }} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        {/* 实体表格 - 更新表头和内容 */}
        <div className="h-80 min-w-[400px] border border-border rounded-lg overflow-hidden bg-white">
          <div className="h-full overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">Count</th>
                  <th className="px-3 py-2 text-left">Entities</th>
                </tr>
              </thead>
              <tbody>
                {/* tableData 结构已在 WorkspacePage 中适配 */}
                {data.tableData.map((row: any, index: number) => (
                  <tr key={index} className="border-t border-border">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.color }}></div>
                        {row.category} 
                      </div>
                    </td>
                    <td className="px-3 py-2">{row.count}</td>
                    <td className="px-3 py-2">
                      {row.entities.join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// 关系分析结果图表组件 - 更新表头和内容
const RelationChartComponent: React.FC<{data: any}> = ({ data }) => {
  if (!data || !data.pieData || !data.relations) {
    return <div className="mt-4 text-sm text-muted-foreground">Relation data is missing or incomplete.</div>;
  }

  return (
    <div className="mt-4 border border-border rounded-lg overflow-hidden bg-card/50 animate-fade-in w-full max-w-[150%]">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="font-medium text-sm">Relation Type Distribution</h3>
      </div>
      <div className="flex flex-nowrap gap-4 p-4 overflow-x-auto">
        {/* 饼图 */}
        <div className="h-80 min-w-[320px] border border-border rounded-lg p-3 bg-white">
          <Pie
            data={data.pieData} // pieData 结构已在 WorkspacePage 中适配
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'right',
                  labels: {
                    boxWidth: 12,
                    font: {
                      size: 10
                    }
                  }
                },
                title: {
                  display: true,
                  text: 'Relation Types',
                  font: {
                    size: 14
                  }
                }
              }
            }}
          />
        </div>
        
        {/* 关系表格 */}
        <div className="h-80 min-w-[500px] border border-border rounded-lg overflow-hidden bg-white">
          <div className="h-full overflow-auto p-2">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left">Source Entity</th>
                  <th className="px-3 py-2 text-left">Relation</th>
                  <th className="px-3 py-2 text-left">Target Entity</th>
                </tr>
              </thead>
              <tbody>
                {/* relations 结构已在 WorkspacePage 中适配 */}
                {data.relations.map((rel: any, index: number) => (
                  <tr key={index} className="border-t border-border">
                    <td className="px-3 py-2">{rel.source}</td>
                    <td className="px-3 py-2">
                      <span className="px-1.5 py-0.5 bg-primary/10 text-primary rounded text-xs">
                        {rel.relation}
                      </span>
                    </td>
                    <td className="px-3 py-2">{rel.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// 知识图谱组件 - 更新标题
const GraphComponent: React.FC<{data: any}> = ({ data }) => {
  if (!data || !data.nodes || !data.links) {
     return <div className="mt-4 text-sm text-muted-foreground">Graph data is missing or incomplete.</div>;
  }
  
  return (
    <div className="mt-4 border border-border rounded-lg overflow-hidden bg-card/50 animate-fade-in w-full max-w-[150%]">

      <div className="p-0 h-[400px]">
        <KnowledgeGraph 
          data={data} 
          height={400}
        />
      </div>
    </div>
  );
};

const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  inputMessage,
  setInputMessage,
  onSendMessage,
  onClearChat,
  isCollapsed = false,
  onCollapse
}) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // 处理收起/展开切换
  const toggleCollapse = () => {
    if (onCollapse) {
      onCollapse(!isCollapsed);
    }
  };

  // 自动滚动到最新消息
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className={`h-full flex flex-col border-l border-border animate-fade-in transition-all duration-300 relative ${isCollapsed ? 'w-12' : 'w-full'}`}>
      {/* 收起/展开按钮 */}
      <button
        onClick={toggleCollapse}
        className="absolute -left-3 top-1/2 transform -translate-y-1/2 z-10 bg-card border border-border shadow-md rounded-full p-1.5 hover:bg-muted hover:scale-110 transition-all duration-200"
        aria-label={isCollapsed ? "展开" : "收起"}
      >
        <div className={`
          w-0 h-0 
          ${isCollapsed 
            ? "border-t-4 border-b-4 border-l-0 border-r-6 border-transparent border-r-primary" 
            : "border-t-4 border-b-4 border-r-0 border-l-6 border-transparent border-l-primary"
          }
          transition-all duration-200
        `} />
      </button>

      {isCollapsed ? (
        // 收起状态
        <div className="flex flex-col h-full items-center justify-center gap-4 py-4">
          <MessageSquare className="h-5 w-5 text-primary" />
          <p className="writing-vertical text-xs text-muted-foreground rotate-180">
            聊天面板
          </p>
        </div>
      ) : (
        // 展开状态
        <>
          {/* 聊天历史 */}
          <div 
            className="flex-1 overflow-y-auto p-4 space-y-4" 
            ref={chatContainerRef}
          >
            {messages.length > 0 ? (
              messages.map(message => (
                <div
                  key={message.id}
                  className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-3 ${
                      message.isUser
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground'
                    } animate-slide-up`}
                  >
                    {message.isLoading ? (
                      <TypewriterText text={message.text} />
                    ) : (
                      <MarkdownText text={message.text} />
                    )}
                    
                    {/* 显示分析图表 (使用适配后的组件) */}
                    {!message.isUser && message.chartData && (
                      <>
                        {message.chartData.type === 'entity' && (
                          <EntityChartComponent data={message.chartData.data} />
                        )}
                        {message.chartData.type === 'relation' && (
                          <RelationChartComponent data={message.chartData.data} />
                        )}
                        {message.chartData.type === 'graph' && (
                          <GraphComponent data={message.chartData.data} />
                        )}
                      </>
                    )}
                    
                    {/* 添加操作按钮 */}
                    {!message.isUser && message.actions && message.actions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {message.actions.map((action, index) => (
                          <button
                            key={index}
                            onClick={action.onClick}
                            className="px-3 py-1.5 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90 transition-colors"
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    )}
                    
                    <p className="text-xs opacity-70 mt-2">
                      {message.timestamp.toLocaleDateString()} {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-muted-foreground">开始与AI助手交流，询问关于文档的问题</p>
                </div>
              </div>
            )}
          </div>

          {/* 输入区域 */}
          <div className="border-t border-border p-3">
            <div className="flex justify-end mb-2">
              <button
                onClick={onClearChat}
                className="text-xs flex items-center gap-1 text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash className="h-3 w-3" /> 清除聊天
              </button>
            </div>
            <form onSubmit={onSendMessage} className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 rounded-lg border border-input bg-background py-2.5 px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all"
                placeholder="询问关于文档的问题..."
              />
              <button
                type="submit"
                className="p-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                disabled={!inputMessage.trim()}
              >
                <Send className="h-5 w-5" />
              </button>
            </form>
          </div>
        </>
      )}
      
      {/* 添加动画样式 */}
      <style dangerouslySetInnerHTML={{ __html: `
        .writing-vertical {
          writing-mode: vertical-rl;
        }
      `}} />
    </div>
  );
};

export default ChatPanel; 