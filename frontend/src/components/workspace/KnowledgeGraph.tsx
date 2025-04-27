import React, { useCallback, useEffect, useRef, useState } from 'react';
// @ts-ignore - 忽略模块类型声明错误
import ForceGraph2D from 'react-force-graph-2d';
import { 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RefreshCw, 
  Search, 
  Network, 
  Filter, 
  XCircle, 
  Maximize2, 
  Minimize2, 
  Info
} from 'lucide-react';

import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '../ui/card';
import { Button } from '../ui/button';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from '../ui/tooltip';

// 注意：以下组件可能需要单独安装或创建
// import { Badge } from '../ui/badge';
// import { Input } from '../ui/input';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
// import { 
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuCheckboxItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from '../ui/dropdown-menu';

// 自定义Badge组件
const Badge = ({ children, style, variant, className, onClick }: { 
  children: React.ReactNode; 
  style?: React.CSSProperties; 
  variant?: 'default' | 'outline';
  className?: string;
  onClick?: () => void;
}) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
      variant === 'outline' 
        ? 'bg-transparent border border-current' 
        : 'text-white'
    } ${className || ''}`}
    style={style}
    onClick={onClick}
  >
    {children}
  </span>
);

// 自定义Input组件
const Input = ({ 
  placeholder, 
  value, 
  onChange, 
  className 
}: { 
  placeholder?: string; 
  value: string; 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}) => (
  <input
    type="text"
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ''}`}
  />
);

// 定义图谱节点类型 - 更新 type 允许新类型
export interface GraphNode {
  id: string;
  name: string;
  type: 'material' | 'property' | 'method' | 'application' | 'MAT' | 'MET' | 'APL' | 'DSC' | 'DATA' | 'CON' | 'ATTR';
  val?: number;
  x?: number;
  y?: number;
  color?: string;
  highlighted?: boolean;
}

// 定义图谱连接类型
export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  relation: string;
  curvature?: number;
  highlighted?: boolean;
}

// 定义图谱数据类型
export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

// 定义组件属性
interface KnowledgeGraphProps {
  data: GraphData;
  height?: number;
  width?: number;
}

// 实体类型对应的颜色映射 - 更新为新类型和颜色
const nodeColors = {
  MAT: '#FF6384', // Material (亮粉红)
  MET: '#FFCE56', // Method (亮黄)
  APL: '#4BC0C0', // Application (青色)
  DSC: '#9966FF', // Descriptor (亮紫)
  DATA: '#36A2EB', // Quantitative Data (亮蓝)
  CON: '#FF9F40', // Condition (亮橙)
  ATTR: '#50C878'  // Attribute (翠绿)
};

// 节点类型映射到中文 - 更新为新类型
const nodeTypeLabels = {
  MAT: 'Material',
  MET: 'Method',
  APL: 'Application',
  DSC: 'Descriptor',
  DATA: 'Data',
  CON: 'Condition',
  ATTR: 'Attribute'
};

const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ 
  data, 
  height = 500, 
  width
}) => {
  const [graphData, setGraphData] = useState<{
    nodes: GraphNode[];
    links: GraphLink[];
  }>({ nodes: [], links: [] });
  
  // 显式定义ForceGraph2D的ref类型
  const graphRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 交互状态
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [visibleTypes, setVisibleTypes] = useState<{
    [key: string]: boolean;
  }>({
    material: true,
    property: true,
    method: true,
    application: true
  });
  const [nodeCount, setNodeCount] = useState<{[key: string]: number}>({});
  const [linkCount, setLinkCount] = useState(0);
  
  // 准备图谱数据 - 确保使用新类型
  useEffect(() => {
    if (data) {
      const counts: { [key: string]: number } = {};
      Object.keys(nodeTypeLabels).forEach(type => counts[type] = 0);
      
      const nodes = data.nodes.map(node => {
        // 确保 node.type 是新类型之一
        const nodeTypeKey = node.type as keyof typeof nodeTypeLabels;
        if (counts.hasOwnProperty(nodeTypeKey)) {
          counts[nodeTypeKey]++;
        }
        return {
          ...node,
          color: nodeColors[nodeTypeKey] || '#cccccc', // 使用新颜色，提供默认值
          val: node.val || 1,
          highlighted: !!searchTerm && node.name.toLowerCase().includes(searchTerm.toLowerCase())
        };
      });
      
      // 过滤节点时使用新的类型键
      const filteredNodes = nodes.filter(node => visibleTypes[node.type as keyof typeof visibleTypes]);
      const filteredNodeIds = new Set(filteredNodes.map(node => node.id));
      
      const links = data.links
        .map(link => ({
          ...link,
          curvature: 0.2,
          highlighted: !!searchTerm && 
            typeof link.relation === 'string' && 
            link.relation.toLowerCase().includes(searchTerm.toLowerCase())
        }))
        .filter(link => {
          const sourceId = typeof link.source === 'string' ? link.source : (link.source as GraphNode).id;
          const targetId = typeof link.target === 'string' ? link.target : (link.target as GraphNode).id;
          return filteredNodeIds.has(sourceId) && filteredNodeIds.has(targetId);
        });
      
      setNodeCount(counts);
      setLinkCount(links.length);
      setGraphData({ nodes: filteredNodes, links });
    }
  }, [data, searchTerm, visibleTypes]);
  
  // 配置力导向引擎
  useEffect(() => {
    if (graphRef.current) {
      // 增强节点间的排斥力
      graphRef.current.d3Force('charge').strength(-400); 
      // 设置链接的理想距离
      graphRef.current.d3Force('link').distance(100); 
      // 可以选择性地添加中心力，将图谱拉向中心
      // graphRef.current.d3Force('center', d3.forceCenter());
      // 重新加热模拟以应用新的力设置
      graphRef.current.d3ReheatSimulation();
    }
  }, [graphData]); // 当图谱数据变化时重新配置力
  
  // 下载图谱为PNG
  const handleDownloadImage = useCallback(() => {
    if (graphRef.current) {
      const canvas = graphRef.current.canvas();
      if (canvas) {
        const link = document.createElement('a');
        link.setAttribute('download', '材料科学知识图谱.png');
        link.setAttribute('href', canvas.toDataURL('image/png'));
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  }, []);
  
  // 放大图谱
  const handleZoomIn = useCallback(() => {
    if (graphRef.current) {
      const currentZoom = graphRef.current.zoom();
      graphRef.current.zoom(currentZoom * 1.2, 400);
    }
  }, []);
  
  // 缩小图谱
  const handleZoomOut = useCallback(() => {
    if (graphRef.current) {
      const currentZoom = graphRef.current.zoom();
      graphRef.current.zoom(currentZoom / 1.2, 400);
    }
  }, []);
  
  // 重置图谱视图
  const handleResetView = useCallback(() => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400);
    }
  }, []);
  
  // 切换全屏模式
  const toggleFullScreen = useCallback(() => {
    setIsFullScreen(!isFullScreen);
  }, [isFullScreen]);
  
  // 切换节点类型可见性 - 使用新的类型
  const toggleNodeType = useCallback((type: keyof typeof nodeTypeLabels) => {
    setVisibleTypes(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  }, []);
  
  // 清除搜索
  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setSelectedNode(null);
  }, []);
  
  // 计算容器宽度
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current && !width) {
        graphRef.current?.width(containerRef.current.clientWidth);
      }
    };
    
    window.addEventListener('resize', updateWidth);
    updateWidth();
    
    return () => window.removeEventListener('resize', updateWidth);
  }, [width]);
  
  // 自定义节点渲染 - 确保使用 node.type 作为新类型的键
  const nodeCanvasObject = useCallback((node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const label = node.name;
    const fontSize = 12 / globalScale;
    ctx.font = `${fontSize}px Sans-Serif`;
    
    const nodeTypeKey = node.type as keyof typeof nodeColors;
    const nodeColor = nodeColors[nodeTypeKey] || '#cccccc'; // 使用新颜色

    // 判断节点是否高亮
    const isHighlighted = node.highlighted || 
                          hoveredNode === node || 
                          selectedNode === node;
    
    // 节点关联高亮 (如果当前节点与选中节点有关联)
    const isConnected = selectedNode && graphData.links.some(link => {
      const sourceId = typeof link.source === 'string' ? link.source : (link.source as GraphNode).id;
      const targetId = typeof link.target === 'string' ? link.target : (link.target as GraphNode).id;
      return (sourceId === selectedNode.id && targetId === node.id) || 
             (sourceId === node.id && targetId === selectedNode.id);
    });
    
    // 计算节点大小，高亮或关联的节点更大
    const nodeSize = (node.val || 1) * (isHighlighted ? 6 : isConnected ? 5 : 4);
    
    // 绘制发光效果 (仅当高亮或关联时)
    if (isHighlighted || isConnected) {
      ctx.beginPath();
      ctx.arc(node.x || 0, node.y || 0, nodeSize + 2, 0, 2 * Math.PI);
      ctx.fillStyle = isHighlighted 
        ? 'rgba(255, 255, 255, 0.8)' 
        : 'rgba(255, 255, 255, 0.3)';
      ctx.fill();
    }
    
    // 绘制节点 - 使用新的颜色
    ctx.beginPath();
    ctx.arc(node.x || 0, node.y || 0, nodeSize, 0, 2 * Math.PI);
    ctx.fillStyle = node.color || nodeColor; // 优先使用节点自身的颜色，否则用类型颜色
    ctx.fill();
    
    // 绘制节点边框
    ctx.strokeStyle = isHighlighted ? '#ffffff' : 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = isHighlighted ? 1.5 : 0.5;
    ctx.stroke();
    
    // 绘制文本背景
    const textWidth = ctx.measureText(label).width;
    const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.5);
    
    ctx.fillStyle = isHighlighted 
      ? 'rgba(255, 255, 255, 0.9)' 
      : isConnected 
        ? 'rgba(255, 255, 255, 0.7)' 
        : 'rgba(255, 255, 255, 0.6)';
    
    ctx.fillRect(
      (node.x || 0) - bckgDimensions[0] / 2,
      (node.y || 0) + nodeSize + 2,
      bckgDimensions[0],
      bckgDimensions[1]
    );
    
    // 绘制节点标签
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isHighlighted ? '#000000' : '#222222';
    ctx.fillText(
      label,
      node.x || 0,
      (node.y || 0) + nodeSize + 2 + fontSize / 2
    );
  }, [graphData, hoveredNode, selectedNode, searchTerm]); // 添加 searchTerm 依赖
  
  // 自定义连接线渲染
  const linkCanvasObject = useCallback((link: GraphLink, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const start = link.source as GraphNode;
    const end = link.target as GraphNode;
    
    if (!start || !end || typeof start.x === 'undefined' || typeof end.x === 'undefined' || 
        typeof start.y === 'undefined' || typeof end.y === 'undefined') return;
    
    // 判断连接是否高亮 (搜索匹配或与选中节点相关)
    const isHighlighted = link.highlighted || 
                          selectedNode && (
                            (typeof link.source === 'object' && link.source.id === selectedNode.id) ||
                            (typeof link.target === 'object' && link.target.id === selectedNode.id)
                          );
    
    // 仅在缩放比例足够大或连接高亮时显示关系标签
    if ((globalScale >= 0.8 || isHighlighted) && link.relation) {
      const fontSize = isHighlighted ? 12 / globalScale : 10 / globalScale;
      ctx.font = `${isHighlighted ? 'bold ' : ''}${fontSize}px Sans-Serif`;
      
      // 计算连接中点位置
      const middleX = start.x + (end.x - start.x) / 2;
      const middleY = start.y + (end.y - start.y) / 2;
      
      // 绘制文本背景
      const textWidth = ctx.measureText(link.relation).width;
      const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2);
      
      ctx.fillStyle = isHighlighted
        ? 'rgba(255, 255, 255, 0.95)'
        : 'rgba(255, 255, 255, 0.8)';
      
      ctx.fillRect(
        middleX - bckgDimensions[0] / 2,
        middleY - bckgDimensions[1] / 2,
        bckgDimensions[0],
        bckgDimensions[1]
      );
      
      // 绘制边框
      if (isHighlighted) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(
          middleX - bckgDimensions[0] / 2,
          middleY - bckgDimensions[1] / 2,
          bckgDimensions[0],
          bckgDimensions[1]
        );
      }
      
      // 绘制关系标签
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isHighlighted ? '#000000' : '#555555';
      ctx.fillText(link.relation, middleX, middleY);
    }
  }, [selectedNode]);

  return (
    <Card className={`overflow-hidden border shadow-lg bg-gradient-to-br from-slate-50 to-slate-100 ${isFullScreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}>
      <CardHeader className="pb-2 bg-gradient-to-r from-slate-100 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Network className="h-5 w-5 text-primary mr-2" />
            <div>
              <CardTitle className="text-lg">材料科学知识图谱</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                共显示 {graphData.nodes.length} 个节点, {graphData.links.length} 个关系
              </CardDescription>
            </div>
          </div>
        
          {/* 搜索框 */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Input
                placeholder="搜索节点或关系..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64 h-8 text-sm pr-8"
              />
              {searchTerm && (
                <button 
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={clearSearch}
                >
                  <XCircle className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <div className="px-4 py-2 flex flex-wrap items-center gap-2 border-t border-b bg-muted/20">
        {/* 筛选控件 - 使用新的类型 */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground">显示:</span>
          {Object.entries(nodeTypeLabels).map(([type, label]) => {
             const typeKey = type as keyof typeof nodeTypeLabels;
             return (
              <Badge 
                key={typeKey} 
                variant={visibleTypes[typeKey] ? "default" : "outline"}
                className={`cursor-pointer transition-all ${visibleTypes[typeKey] ? "" : "opacity-60"}`}
                onClick={() => toggleNodeType(typeKey)}
                style={{ backgroundColor: visibleTypes[typeKey] ? nodeColors[typeKey] : "transparent" }}
              >
                {label} ({nodeCount[typeKey] || 0})
              </Badge>
             );
          })}
        </div>

        <div className="ml-auto flex items-center gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleZoomIn}
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>放大</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleZoomOut}
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>缩小</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleResetView}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>重置视图</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleDownloadImage}
                >
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>下载图片</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={toggleFullScreen}
                >
                  {isFullScreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>{isFullScreen ? '退出全屏' : '全屏显示'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
      
      <div className="relative">
        {/* 节点详情面板 - 使用新的类型和颜色 */}
        {selectedNode && (
          <div className="absolute top-4 left-4 z-10 w-64 bg-white/90 backdrop-blur-sm rounded-lg border shadow-lg p-3 animate-in fade-in slide-in-from-left">
            <div className="flex justify-between items-start mb-2">
              <Badge style={{ backgroundColor: nodeColors[selectedNode.type as keyof typeof nodeColors] }}>
                {nodeTypeLabels[selectedNode.type as keyof typeof nodeTypeLabels]}
              </Badge>
              <button
                className="text-muted-foreground hover:text-foreground"
                onClick={() => setSelectedNode(null)}
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
            <h4 className="font-medium text-base mb-1">{selectedNode.name}</h4>
            
            {/* 关联关系 */}
            <div className="mt-3">
              <h5 className="text-xs font-medium text-muted-foreground mb-1">相关关系</h5>
              <div className="max-h-36 overflow-y-auto">
                <ul className="text-xs space-y-1">
                  {graphData.links
                    .filter(link => {
                      const sourceId = typeof link.source === 'string' ? link.source : (link.source as GraphNode).id;
                      const targetId = typeof link.target === 'string' ? link.target : (link.target as GraphNode).id;
                      return sourceId === selectedNode.id || targetId === selectedNode.id;
                    })
                    .map((link, i) => {
                      const sourceId = typeof link.source === 'string' ? link.source : (link.source as GraphNode).id;
                      const targetId = typeof link.target === 'string' ? link.target : (link.target as GraphNode).id;
                      const otherNodeId = sourceId === selectedNode.id ? targetId : sourceId;
                      const otherNode = graphData.nodes.find(n => n.id === otherNodeId);
                      if (!otherNode) return null;
                      const otherNodeTypeKey = otherNode.type as keyof typeof nodeColors;
                      
                      return (
                        <li key={i} className="p-1 hover:bg-muted rounded">
                          <span className="font-medium">
                            {sourceId === selectedNode.id ? '→' : '←'} {link.relation}
                          </span>
                          <div 
                            className="flex items-center mt-0.5 cursor-pointer hover:underline"
                            onClick={() => {
                              setSelectedNode(otherNode);
                              if (graphRef.current) {
                                graphRef.current.centerAt(otherNode.x, otherNode.y, 1000);
                                graphRef.current.zoom(1.5, 1000);
                              }
                            }}
                          >
                            <div
                              className="w-2 h-2 rounded-full mr-1"
                              style={{ backgroundColor: nodeColors[otherNodeTypeKey] || '#cccccc' }} // 使用新颜色
                            />
                            {otherNode.name}
                          </div>
                        </li>
                      );
                    })}
                </ul>
              </div>
            </div>
          </div>
        )}
        
        <CardContent className="p-0">
          <div ref={containerRef} style={{ width: '100%' }}>
            {graphData.nodes.length > 0 && (
              <ForceGraph2D
                ref={graphRef}
                graphData={graphData}
                height={isFullScreen ? window.innerHeight - 120 : height}
                width={width}
                nodeCanvasObject={nodeCanvasObject}
                linkCanvasObject={linkCanvasObject}
                linkCurvature={0}
                linkDirectionalArrowLength={6}
                linkDirectionalArrowRelPos={1}
                linkDirectionalArrowColor="#666666"
                linkWidth={link => {
                  // 连接与选中节点相关，或者匹配搜索条件时加粗
                  const isHighlighted = 
                    link.highlighted || 
                    selectedNode && (
                      (typeof link.source === 'object' && link.source.id === selectedNode.id) ||
                      (typeof link.target === 'object' && link.target.id === selectedNode.id)
                    );
                  return isHighlighted ? 2 : 1;
                }}
                linkColor={() => "#666666"}
                onNodeHover={node => {
                  setHoveredNode(node || null);
                  document.body.style.cursor = node ? 'pointer' : 'default';
                }}
                onNodeClick={node => {
                  setSelectedNode(node);
                  if (graphRef.current) {
                    graphRef.current.centerAt(node.x, node.y, 1000);
                    graphRef.current.zoom(1.5, 1000);
                  }
                }}
                cooldownTicks={200}
                onEngineStop={() => {
                  graphRef.current?.zoomToFit(400, 60);
                }}
              />
            )}
          </div>
        </CardContent>
      </div>
    </Card>
  );
};

export default KnowledgeGraph; 