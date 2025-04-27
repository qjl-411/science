import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BarChart, LineChart, PieChart, 
  Bar, Line, Pie, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, Cell 
} from "recharts";
import { 
  BookOpen, TrendingUp, Award, Layers, AlertTriangle, 
  ZoomIn, ChevronRight, BarChart2, PieChart as PieChartIcon, 
  LineChart as LineChartIcon, CheckCircle2
} from "lucide-react";

// 模拟数据
const mockData = {
  summary: {
    overview: "近年来，锂离子电池材料研究取得了显著进展，特别是在高能量密度、长循环寿命和安全性方面。研究人员通过材料结构设计、表面改性和界面工程等多种策略，不断突破性能瓶颈。",
    key_findings: [
      "新型硅基负极材料实现了超过2000 mAh/g的比容量",
      "高镍正极材料在1000次循环后仍保持90%以上的容量",
      "固态电解质材料展现出优异的离子电导率和界面稳定性"
    ],
    performance_analysis: "通过材料结构优化和界面工程，电池性能得到显著提升。新型电极材料展现出优异的倍率性能和循环稳定性，为下一代高能量密度电池提供了可能。",
    applications: "这些创新材料可应用于电动汽车、便携式电子设备、电网储能等多个领域，推动能源存储技术的革新。",
    future_trends: "未来研究将聚焦于材料的多功能集成、制备工艺的优化以及大规模生产的可行性研究。"
  },
  trends: [
    "高能量密度电极材料的开发",
    "固态电解质的研究进展",
    "界面工程与稳定性提升",
    "新型表征技术的应用",
    "绿色制备工艺的探索"
  ],
  materials: [
    {
      name: "硅基复合负极材料",
      key_properties: "比容量>2000 mAh/g，首次效率>90%",
      advantages: "高容量、资源丰富、环境友好",
      challenges: "体积膨胀、循环稳定性、界面反应"
    },
    {
      name: "高镍层状正极材料",
      key_properties: "比容量>200 mAh/g，循环寿命>1000次",
      advantages: "高能量密度、成本优势、工艺成熟",
      challenges: "热稳定性、界面副反应、结构退化"
    },
    {
      name: "硫化物固态电解质",
      key_properties: "离子电导率>10 mS/cm，电化学窗口>5V",
      advantages: "高安全性、宽温区工作、抑制枝晶",
      challenges: "界面阻抗、空气稳定性、制备工艺"
    }
  ],
  performance: [
    {
      metric: "能量密度",
      description: "新型材料体系能量密度突破400 Wh/kg",
      improvement_methods: "材料结构设计、界面优化、工艺改进"
    },
    {
      metric: "循环寿命",
      description: "部分材料体系循环寿命超过2000次",
      improvement_methods: "表面包覆、掺杂改性、电解液优化"
    },
    {
      metric: "倍率性能",
      description: "5C倍率下容量保持率>80%",
      improvement_methods: "纳米结构设计、导电网络构建"
    }
  ],
  challenges: [
    {
      challenge: "材料稳定性",
      impact: "影响电池寿命和安全性",
      solutions: "界面工程、结构设计、添加剂开发"
    },
    {
      challenge: "制备成本",
      impact: "限制商业化应用",
      solutions: "工艺优化、规模化生产、资源利用"
    },
    {
      challenge: "环境友好性",
      impact: "可持续发展要求",
      solutions: "绿色工艺、回收利用、替代材料"
    }
  ]
};

// 模拟图表数据
const mockChartData = {
  performanceData: [
    { name: "硅基负极", capacity: 2000, retention: 85 },
    { name: "高镍正极", capacity: 220, retention: 92 },
    { name: "硫化物电解质", capacity: 180, retention: 88 },
    { name: "石墨负极", capacity: 372, retention: 95 },
    { name: "磷酸铁锂", capacity: 170, retention: 98 }
  ],
  trendData: [
    { year: 2020, papers: 120 },
    { year: 2021, papers: 180 },
    { year: 2022, papers: 250 },
    { year: 2023, papers: 320 },
    { year: 2024, papers: 400 }
  ],
  topicData: [
    { name: "电极材料", value: 35 },
    { name: "电解质", value: 25 },
    { name: "界面工程", value: 20 },
    { name: "表征技术", value: 15 },
    { name: "工艺优化", value: 5 }
  ],
  challengesData: [
    { name: "材料稳定性", impact: 85 },
    { name: "制备成本", impact: 75 },
    { name: "环境友好性", impact: 65 },
    { name: "工艺控制", impact: 60 },
    { name: "规模化生产", impact: 55 }
  ]
};

// 临时使用原生组件替代
const Tabs = ({ children, defaultValue, value, onValueChange, className }) => (
  <div className={className}>{children}</div>
);
const TabsList = ({ children, className }) => (
  <div className={className}>{children}</div>
);
const TabsTrigger = ({ children, value, className }) => (
  <button className={className}>{children}</button>
);
const TabsContent = ({ children, value, className }) => (
  <div className={className}>{children}</div>
);
const Card = ({ children, className = "" }) => (
  <div className={`border rounded-lg shadow-sm ${className}`}>{children}</div>
);
const CardHeader = ({ children, className = "" }) => (
  <div className={`p-4 border-b ${className}`}>{children}</div>
);
const CardTitle = ({ children, className = "" }) => (
  <h3 className={`text-lg font-semibold ${className}`}>{children}</h3>
);
const CardContent = ({ children, className = "" }) => (
  <div className={`p-4 ${className}`}>{children}</div>
);
const Badge = ({ children, variant, className = "" }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
    {children}
  </span>
);

const COLORS = [
  "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF",
  "#FF9F40", "#8AC926", "#1982C4", "#6A4C93", "#FFC857"
];

export default function LiteratureReport() {
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedMaterial, setExpandedMaterial] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);

  return (
    <div className="w-full space-y-6">
      {/* Summary Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white p-6 rounded-lg shadow-lg">
        <div className="flex items-center mb-4">
          <BookOpen className="h-8 w-8 mr-3" />
          <h2 className="text-2xl font-bold">锂离子电池材料研究进展</h2>
        </div>
        <p className="text-lg mb-4">{mockData.summary.overview}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {mockData.trends.map((trend, index) => (
            <Badge key={index} variant="outline" className="bg-blue-600 text-white border-white">
              {trend}
            </Badge>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs 
        defaultValue="overview" 
        value={activeTab} 
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> 概述
          </TabsTrigger>
          <TabsTrigger value="materials" className="flex items-center gap-2">
            <Layers className="h-4 w-4" /> 材料
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <Award className="h-4 w-4" /> 性能
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> 趋势
          </TabsTrigger>
          <TabsTrigger value="challenges" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" /> 挑战
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle2 className="h-5 w-5 mr-2 text-green-500" /> 主要发现
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {mockData.summary.key_findings.map((finding, index) => (
                  <motion.li 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start"
                  >
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3">
                      {index + 1}
                    </div>
                    <p>{finding}</p>
                  </motion.li>
                ))}
              </ul>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>性能分析</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{mockData.summary.performance_analysis}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>应用领域</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{mockData.summary.applications}</p>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>未来趋势</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{mockData.summary.future_trends}</p>
            </CardContent>
          </Card>
          
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-4">研究热点分布</h3>
            <div className="bg-slate-50 p-4 rounded-lg border">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={mockChartData.topicData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {mockChartData.topicData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>
        
        {/* Materials Tab */}
        <TabsContent value="materials" className="space-y-6 mt-4">
          <h3 className="text-xl font-bold mb-4">关键材料分析</h3>
          
          <div className="space-y-4">
            {mockData.materials.map((material, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="overflow-hidden">
                  <CardHeader 
                    className="bg-slate-50 cursor-pointer"
                    onClick={() => setExpandedMaterial(expandedMaterial === index ? null : index)}
                  >
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center">
                        <div className="h-4 w-4 rounded-full mr-3" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        {material.name}
                      </span>
                      <ChevronRight 
                        className={`h-5 w-5 transition-transform ${expandedMaterial === index ? 'rotate-90' : ''}`} 
                      />
                    </CardTitle>
                  </CardHeader>
                  
                  <AnimatePresence>
                    {expandedMaterial === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <CardContent className="pt-4">
                          <div className="space-y-4">
                            <div>
                              <h4 className="text-sm font-semibold text-muted-foreground mb-1">关键性能</h4>
                              <p>{material.key_properties}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-semibold text-muted-foreground mb-1">优势</h4>
                                <p>{material.advantages}</p>
                              </div>

                              <div>
                                <h4 className="text-sm font-semibold text-muted-foreground mb-1">挑战</h4>
                                <p>{material.challenges}</p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
        
        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6 mt-4">
          <h3 className="text-xl font-bold mb-4">性能分析</h3>
          
          <div className="space-y-4">
            {mockData.performance.map((item, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{item.metric}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">{item.description}</p>
                  <p className="text-sm text-muted-foreground">改进方法：{item.improvement_methods}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-4">性能对比</h3>
            <div className="bg-slate-50 p-4 rounded-lg border">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mockChartData.performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="capacity" fill="#8884d8" name="比容量 (mAh/g)" />
                  <Bar yAxisId="right" dataKey="retention" fill="#82ca9d" name="容量保持率 (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>
        
        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6 mt-4">
          <h3 className="text-xl font-bold mb-4">研究趋势</h3>
          
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>发表趋势</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 p-4 rounded-lg border">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={mockChartData.trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="papers" stroke="#8884d8" name="发表数量" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Challenges Tab */}
        <TabsContent value="challenges" className="space-y-6 mt-4">
          <h3 className="text-xl font-bold mb-4">挑战分析</h3>
          
          <div className="space-y-4">
            {mockData.challenges.map((challenge, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{challenge.challenge}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">影响：{challenge.impact}</p>
                  <p className="text-sm text-muted-foreground">解决方案：{challenge.solutions}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-4">挑战影响程度</h3>
            <div className="bg-slate-50 p-4 rounded-lg border">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mockChartData.challengesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="impact" fill="#8884d8" name="影响程度" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
