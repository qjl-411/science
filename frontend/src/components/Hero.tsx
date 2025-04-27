"use client"

import React from "react";
import { motion } from "framer-motion";
import { ChevronDown, Github, ArrowRight, Star, Zap, FileText, Code } from "lucide-react";

const Hero: React.FC = () => {
  const scrollToFeatures = () => {
    const featuresSection = document.getElementById("features-section");
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="h-screen relative overflow-hidden flex flex-col justify-center bg-gradient-to-br from-blue-50 via-blue-50 to-indigo-50">


      {/* 主内容区 */}
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10 items-center">
          {/* 左侧内容 */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.8 }}
            className="w-full flex flex-col justify-center h-full"
          >
            {/* 顶部装饰图案 */}
            <div className="flex items-center mb-6">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 w-14 h-14 flex items-center justify-center rounded-lg shadow-lg shadow-blue-200/50 mr-3">
                <span className="text-white font-bold text-2xl">M</span>
              </div>
              <div>
                <h2 className="font-bold text-2xl text-gray-800">MatSCI</h2>
                <div className="h-1.5 w-20 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full mt-1"></div>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 mb-6 leading-none" style={{fontFamily:'Segoe UI,Roboto,Arial,sans-serif'}}>
              <span className="block">开放灵活的</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 drop-shadow-md py-1">生成式 AI</span>
              <span className="block">应用开发框架</span>
            </h1>
            
            <div className="bg-white/60 backdrop-blur-sm border border-blue-100/50 rounded-xl p-4 mb-6 shadow-sm">
              <p className="text-gray-700 text-lg leading-relaxed">
                构建<span className="font-semibold">材料科学AI原生应用</span>的核心技术栈，通过自研<span className="font-semibold text-blue-600">MatGLM模型</span>专注提升科研效能与价值创造。
              </p>
            </div>
            
            {/* 核心特性 */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex items-start">
                <div className="bg-blue-100 p-1.5 rounded-lg mr-3 flex-shrink-0">
                  <Star className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-sm text-gray-800">高性能模型</h3>
                  <p className="text-xs text-gray-600">F1值高达92%，提升31%</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-indigo-100 p-1.5 rounded-lg mr-3 flex-shrink-0">
                  <Zap className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-medium text-sm text-gray-800">智能推理引擎</h3>
                  <p className="text-xs text-gray-600">材料属性精准预测与分析</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-purple-100 p-1.5 rounded-lg mr-3 flex-shrink-0">
                  <FileText className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-sm text-gray-800">文献处理自动化</h3>
                  <p className="text-xs text-gray-600">3分钟完成单篇文献处理</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-green-100 p-1.5 rounded-lg mr-3 flex-shrink-0">
                  <Code className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-sm text-gray-800">低碳计算优化</h3>
                  <p className="text-xs text-gray-600">GPU能耗降低64%</p>
                </div>
              </div>
            </div>
            
            <div className="flex gap-4 items-center">
              <a 
                href="https://github.com/matsci" 
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-300 shadow-md shadow-blue-200/50"
              >
                <Github className="h-5 w-5" />
                <span className="font-medium">获取源码</span>
              </a>
              <button className="flex items-center gap-2 px-6 py-3 bg-white rounded-full hover:bg-gray-50 transition-all duration-300 shadow-md border border-blue-100">
                <span className="font-medium">了解更多</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            
            {/* 数据统计 */}
            <div className="flex justify-between items-center mt-6 py-3 px-4 bg-white/70 border border-blue-100/50 rounded-xl backdrop-blur-sm">
              <div className="text-center">
                <span className="block text-blue-600 font-bold text-xl">120万+</span>
                <span className="text-xs text-gray-600">知识数据条目</span>
              </div>
              <div className="h-8 w-px bg-gray-200"></div>
              <div className="text-center">
                <span className="block text-indigo-600 font-bold text-xl">5万+</span>
                <span className="text-xs text-gray-600">专业文献语料</span>
              </div>
              <div className="h-8 w-px bg-gray-200"></div>
              <div className="text-center">
                <span className="block text-purple-600 font-bold text-xl">92%</span>
                <span className="text-xs text-gray-600">实体识别精度</span>
              </div>
            </div>
          </motion.div>

          {/* 右侧界面预览 */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-blue-100 transform hover:rotate-1 transition-transform duration-500"
          >
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100 flex items-center justify-between">
              {/* macOS 三色圆圈 */}
              <div className="flex items-center gap-2 ml-1">
                <span className="w-3 h-3 rounded-full bg-red-500 border border-red-200 shadow-sm"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-400 border border-yellow-200 shadow-sm"></span>
                <span className="w-3 h-3 rounded-full bg-green-500 border border-green-200 shadow-sm"></span>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 w-6 h-6 flex items-center justify-center rounded-md">
                  <span className="text-white font-bold text-xs">M</span>
                </div>
                <span className="font-medium text-sm bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">MatSCI</span>
              </div>
            </div>
            <div className="p-6">
              <img src="/home.png" alt="MatSCI" className="w-full h-auto rounded-lg shadow-md transform hover:scale-[1.02] transition-transform duration-300" />
            </div>
          </motion.div>
        </div>

        {/* 特性卡片区域 - 精简布局 */}
        {/* <div id="features-section" className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-50 group hover:border-blue-100"
          >
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <div className="text-blue-600 font-bold text-lg">M</div>
            </div>
            <h3 className="text-lg font-semibold mb-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">MatGLM Studio</h3>
            <p className="text-gray-600 text-sm">
              可视化编排生成式 AI 应用的专业工作站
            </p>
          </motion.div>
          

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-50 group hover:border-blue-100"
          >
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 16L7 12L12 8M17 12H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">MRA Pipeline</h3>
            <p className="text-gray-600 text-sm">
              安全构建私有材料与大型语言模型之间的数据通道
            </p>
          </motion.div>
          

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-50 group hover:border-blue-100"
          >
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Prompt IDE</h3>
            <p className="text-gray-600 text-sm">
              为提示词工程师精心设计的开发工具
            </p>
          </motion.div>


          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-50 group hover:border-blue-100"
          >
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">文献处理</h3>
            <p className="text-gray-600 text-sm">
              自动化处理文献数据，持续迭代优化
            </p>
          </motion.div>
          

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-50 group hover:border-blue-100"
          >
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 16V12M12 8H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">LLM Agent</h3>
            <p className="text-gray-600 text-sm">
              定制化 Agent，自主调用工具完成任务
            </p>
          </motion.div>
          

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-50 group hover:border-blue-100"
          >
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 17L15 17M9 12L15 12M9 7L15 7M5 22C3.89543 22 3 21.1046 3 20V4C3 2.89543 3.89543 2 5 2H19C20.1046 2 21 2.89543 21 4V20C21 21.1046 20.1046 22 19 22H5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">低碳计算</h3>
            <p className="text-gray-600 text-sm">
              优化AI推理，降低64%GPU能耗
            </p>
          </motion.div>
        </div> */}


        <motion.div
          className="flex justify-center mt-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <button
            onClick={scrollToFeatures}
            className="flex flex-col items-center text-gray-500 hover:text-blue-600 transition-colors group"
            aria-label="滚动查看更多"
          >
            <span className="text-sm font-medium">探索更多</span>
            <motion.div 
              animate={{ y: [0, 10, 0] }} 
              transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.5 }}
              className="bg-white rounded-full p-2 shadow-md group-hover:shadow-lg transition-shadow duration-300"
            >
              <ChevronDown className="h-5 w-5" />
            </motion.div>
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Hero; 