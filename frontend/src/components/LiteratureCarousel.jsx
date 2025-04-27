"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { FileText, Filter, Loader2, Download, Eye, FileCheckIcon, BarChart2, ArrowRight } from "lucide-react"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog"
import PdfPreview from "@/components/PdfPreview"
import LiteratureReport from "@/components/literature-report"
import axios from "axios"


// Sample literature data (as backup data)
const sampleLiteratureItems = [
  {
    id: 1,
    title: "High-performance silicon anodes for next-generation Li-ion batteries",
    authors: "Zhang et al.",
    journal: "Nature Materials",
    year: 2023,
    category: "Battery Materials",
    abstract:
      "Silicon anodes offer high theoretical capacity but suffer from volume expansion and poor cycling stability. This study presents a novel nanostructured silicon anode with enhanced performance for next-generation lithium-ion batteries.",
    doi: "10.1038/s41563-023-01505-4",
    pdfUrl: "/data/papers/01.pdf",
  },
  {
    id: 2,
    title: "Advanced solid-state electrolytes for sodium batteries",
    authors: "Wang et al.",
    journal: "Energy & Environmental Science",
    year: 2022,
    category: "Battery Materials",
    abstract:
      "Solid-state electrolytes offer improved safety and energy density for sodium batteries. This review discusses recent advances in materials design and interface engineering for solid-state sodium batteries.",
    doi: "10.1039/D2EE00688J",
    pdfUrl: "/data/papers/02.pdf",
  },
  {
    id: 3,
    title: "2D transition metal dichalcogenides for flexible electronics",
    authors: "Li et al.",
    journal: "Science",
    year: 2023,
    category: "Semiconductors",
    abstract:
      "Two-dimensional transition metal dichalcogenides exhibit unique electronic properties suitable for flexible electronics. This paper reports on recent advances in fabrication techniques and device performance.",
    doi: "10.1126/science.abc1234",
    pdfUrl: "/data/papers/03.pdf",
  },
  {
    id: 4,
    title: "Perovskite semiconductors for next-generation photovoltaics",
    authors: "Chen et al.",
    journal: "Advanced Materials",
    year: 2022,
    category: "Semiconductors",
    abstract:
      "Perovskite semiconductors have emerged as promising materials for high-efficiency, low-cost solar cells. This review discusses recent progress in improving stability and scaling up production.",
    doi: "10.1002/adma.202201234",
    pdfUrl: "/data/papers/03.pdf",
  },
  {
    id: 5,
    title: "Single-atom catalysts for CO2 electroreduction",
    authors: "Liu et al.",
    journal: "Nature Energy",
    year: 2023,
    category: "Catalysts",
    abstract:
      "Single-atom catalysts offer maximum atom efficiency and unique catalytic properties for CO2 electroreduction. This study presents a novel synthesis method and demonstrates high selectivity toward multi-carbon products.",
    doi: "10.1038/s41560-023-01234-5",
    pdfUrl: "/data/papers/01.pdf",
  },
  {
    id: 6,
    title: "Metal-organic frameworks as efficient photocatalysts",
    authors: "Zhang et al.",
    journal: "Journal of the American Chemical Society",
    year: 2022,
    category: "Catalysts",
    abstract:
      "Metal-organic frameworks (MOFs) combine the advantages of homogeneous and heterogeneous catalysts for photocatalytic applications. This paper reports on a new class of MOFs with record-high quantum efficiency.",
    doi: "10.1021/jacs.2c01234",
    pdfUrl: "/data/papers/02.pdf",
  },
  {
    id: 7,
    title: "Nanomaterial interfaces in biological systems",
    authors: "Johnson et al.",
    journal: "ACS Nano",
    year: 2023,
    category: "Nanomaterials",
    abstract:
      "The interface between nanomaterials and biological systems determines biocompatibility and functionality. This review discusses recent advances in understanding and controlling these interfaces for biomedical applications.",
    doi: "10.1021/acsnano.3c01234",
    pdfUrl: "/data/papers/03.pdf",
  },
  {
    id: 8,
    title: "Polymer-based composites for thermal management",
    authors: "Smith et al.",
    journal: "Advanced Functional Materials",
    year: 2022,
    category: "Polymers",
    abstract:
      "Polymer-based composites offer lightweight and flexible solutions for thermal management. This study presents a novel composite with record-high thermal conductivity while maintaining mechanical flexibility.",
    doi: "10.1002/adfm.202201234",
    pdfUrl: "/data/papers/02.pdf",
  },
  {
    id: 9,
    title: "Quantum dots for next-generation display technologies",
    authors: "Park et al.",
    journal: "Nature Photonics",
    year: 2023,
    category: "Semiconductors",
    abstract:
      "Quantum dots offer superior color purity and efficiency for display applications. This paper reports on a new synthesis method that eliminates heavy metals while maintaining optical performance.",
    doi: "10.1038/s41566-023-01234-5",
    pdfUrl: "/data/papers/01.pdf",
  },
  {
    id: 10,
    title: "Sustainable catalysts for hydrogen evolution reaction",
    authors: "Rodriguez et al.",
    journal: "ACS Catalysis",
    year: 2022,
    category: "Catalysts",
    abstract:
      "Sustainable, earth-abundant catalysts are essential for large-scale hydrogen production. This study presents a novel molybdenum-based catalyst with activity rivaling platinum-based benchmarks.",
    doi: "10.1021/acscatal.2c01234",
    pdfUrl: "/data/papers/02.pdf",
  },
  {
    id: 11,
    title: "Graphene-based materials for supercapacitors",
    authors: "Kim et al.",
    journal: "Advanced Energy Materials",
    year: 2023,
    category: "Battery Materials",
    abstract:
      "Graphene-based materials offer high surface area and conductivity for supercapacitor applications. This paper reports on a hierarchical structure with record-high energy and power density.",
    doi: "10.1002/aenm.202301234",
    pdfUrl: "/data/papers/03.pdf",
  },
  {
    id: 12,
    title: "Self-healing polymers for flexible electronics",
    authors: "Wilson et al.",
    journal: "Science Advances",
    year: 2022,
    category: "Polymers",
    abstract:
      "Self-healing polymers can extend the lifetime and reliability of flexible electronics. This study presents a novel polymer that can heal mechanical damage within seconds at room temperature.",
    doi: "10.1126/sciadv.abc1234",
    pdfUrl: "/data/papers/02.pdf",
  },
]

export default function LiteratureCarousel({ searchQuery }) {
  const [isPaused1, setIsPaused1] = useState(false)
  const [isPaused2, setIsPaused2] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [literatureItems, setLiteratureItems] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [reportData, setReportData] = useState(null)
  const [pdfBlob, setPdfBlob] = useState(null)
  const [downloading, setDownloading] = useState(false)
  // Preview modal states
  const [previewOpen, setPreviewOpen] = useState(false)
  const [selectedPaper, setSelectedPaper] = useState(null)

  // Report modal states
  const [reportModalOpen, setReportModalOpen] = useState(false)

  // Initialize with sample data
  useEffect(() => {
    setLiteratureItems(sampleLiteratureItems)
    console.log("Using default data")
  }, [])

  // Fetch data when search query changes
  useEffect(() => {
    if (searchQuery) {
      console.log("Search query:", searchQuery)
      fetchLiteratureData()
    }
  }, [searchQuery])

  // Fetch literature data from API
  const fetchLiteratureData = async () => {
    try {
      setIsLoading(true)

      // In a real implementation, this would be an API call
      // For demo purposes, we'll simulate an API call with a timeout
      await new Promise((resolve) => setTimeout(resolve, 1500))

      try {
        // API call
        const response = await axios.post('/api/analysis/literature', {
          query: searchQuery || "materials science",
          page: 1
        })
        const data = response.data

        if (data.status === "success") {
          setLiteratureItems(data.papers)
          console.log("Using API data")
        } else {
          setLiteratureItems(sampleLiteratureItems)
        }
      } catch (error) {
        console.error("API error:", error)
        setLiteratureItems(sampleLiteratureItems)
      }
    } catch (error) {
      console.error("Error fetching literature data:", error)
      setLiteratureItems(sampleLiteratureItems)
    } finally {
      setIsLoading(false)
    }
  }

  // Generate report from selected papers
  const generateReport = async () => {
    try {
      setIsGeneratingReport(true)

      // Mock report generation with a loading delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // const response = await axios.post("/api/analysis/literature", {
      //   query: searchQuery || "materials science",
      //   page: 1,
      //   analyze: true
      // })
      const response = {data:{status:"success"},}
      // console.log("Report generated:", response.data)

      if (response.data.status === "success") {
        setReportData(response.data)
        setReportModalOpen(true)
      } else {
        throw new Error("Failed to generate report")
      }
    } catch (error) {
      console.error("Error generating report:", error)
      alert("Failed to generate report. Please try again.")
    } finally {
      setIsGeneratingReport(false)
    }
  }

  // Handle paper click for preview
  const handlePaperClick = (paper) => {
    const newPaper = { ...paper }
    if (newPaper.hasOwnProperty('path')) {
      newPaper.pdfUrl = "/data/papers/" + newPaper.path
      delete newPaper.path
    }
    setSelectedPaper(newPaper)
    console.log(newPaper)
    setPreviewOpen(true)
  }

  // Handle PDF loaded callback
  const handlePdfLoaded = (blob) => {
    setPdfBlob(blob)
    console.log(blob)
  }

  // Handle paper download
  const handlePaperDownload = (paper, e) => {
    e.preventDefault()
    if (!pdfBlob) return

    setDownloading(true)

    try {
      // Create download URL
      const downloadUrl = URL.createObjectURL(pdfBlob)

      // Create a temporary anchor tag to trigger download
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = paper.title ? `${paper.title}.pdf` : 'paper.pdf'
      document.body.appendChild(a)
      a.click()

      // Cleanup
      document.body.removeChild(a)
      URL.revokeObjectURL(downloadUrl)

      setDownloading(false)
    } catch (err) {
      console.error('Download failed:', err)
      setDownloading(false)
    }
  }

  // Extract unique categories
  const categories = ["All", ...Array.from(new Set(literatureItems.map((item) => item.category)))]

  // Filter items based on selected category
  const filteredItems =
    selectedCategory === "All" ? literatureItems : literatureItems.filter((item) => item.category === selectedCategory)

  // Split the filtered items into two rows
  // If we have fewer than 3 items after filtering, duplicate them to ensure smooth animation
  const ensureMinimumItems = (items) => {
    if (items.length < 3) {
      return [...items, ...items, ...items]
    }
    return items
  }

  const topRowItems = ensureMinimumItems(filteredItems.slice(0, Math.ceil(filteredItems.length / 2)))
  const bottomRowItems = ensureMinimumItems(filteredItems.slice(Math.ceil(filteredItems.length / 2)))

  return (
    <section className="py-10 bg-background/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Latest Research Papers</h2>
            <p className="text-muted-foreground">Explore our curated collection of materials science publications</p>
          </div>

          <div className="flex flex-wrap gap-4 mt-4 md:mt-0">
            {/* Category filter */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-muted-foreground flex items-center">
                <Filter className="h-4 w-4 mr-1" /> Filter:
              </span>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    selectedCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-foreground border border-primary/30 hover:bg-primary/10"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Generate Report button */}
            <Button
              onClick={generateReport}
              disabled={isGeneratingReport || isLoading || filteredItems.length === 0}
              className="ml-auto"
              size="sm"
              variant="default"
            >
              {isGeneratingReport ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <BarChart2 className="h-4 w-4 mr-2" />
                  Analyze Literature
                </>
              )}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading research papers...</p>
          </div>
        ) : filteredItems.length > 0 ? (
          <>
            {/* Top row - moving left */}
            <div
              className="relative mb-6 overflow-hidden"
              onMouseEnter={() => setIsPaused1(true)}
              onMouseLeave={() => setIsPaused1(false)}
            >
              <div className="flex relative">
                <motion.div
                  className="flex gap-4 min-w-max"
                  key={`top-${selectedCategory}`} // Force re-render on category change
                  animate={
                    isPaused1
                      ? { x: 0 }
                      : {
                          x: [0, -1920],
                          transition: {
                            repeat: Number.POSITIVE_INFINITY,
                            duration: 40,
                            ease: "linear",
                            repeatType: "loop",
                          },
                        }
                  }
                >
                  {/* First set of items */}
                  {topRowItems.map((item, index) => (
                    <LiteratureCard
                      key={`top-${item.id}-${index}`}
                      item={item}
                      onClick={() => handlePaperClick(item)}
                      onDownload={(e) => handlePaperDownload(item, e)}
                    />
                  ))}

                  {/* Duplicate set for seamless looping */}
                  {topRowItems.map((item, index) => (
                    <LiteratureCard
                      key={`top-dup1-${item.id}-${index}`}
                      item={item}
                      onClick={() => handlePaperClick(item)}
                      onDownload={(e) => handlePaperDownload(item, e)}
                    />
                  ))}

                  {/* Third set for extra coverage */}
                  {topRowItems.map((item, index) => (
                    <LiteratureCard
                      key={`top-dup2-${item.id}-${index}`}
                      item={item}
                      onClick={() => handlePaperClick(item)}
                      onDownload={(e) => handlePaperDownload(item, e)}
                    />
                  ))}
                </motion.div>
              </div>

              {/* Gradient overlays */}
              <div className="absolute top-0 bottom-0 left-0 w-16 bg-gradient-to-r from-background to-transparent z-10"></div>
              <div className="absolute top-0 bottom-0 right-0 w-16 bg-gradient-to-l from-background to-transparent z-10"></div>
            </div>

            {/* Bottom row - moving right */}
            <div
              className="relative overflow-hidden"
              onMouseEnter={() => setIsPaused2(true)}
              onMouseLeave={() => setIsPaused2(false)}
            >
              <div className="flex relative">
                <motion.div
                  className="flex gap-4 min-w-max"
                  key={`bottom-${selectedCategory}`} // Force re-render on category change
                  animate={
                    isPaused2
                      ? { x: 0 }
                      : {
                          x: [0, 1920],
                          transition: {
                            repeat: Number.POSITIVE_INFINITY,
                            duration: 45,
                            ease: "linear",
                            repeatType: "loop",
                          },
                        }
                  }
                >
                  {/* First set of items */}
                  {bottomRowItems.map((item, index) => (
                    <LiteratureCard
                      key={`bottom-${item.id}-${index}`}
                      item={item}
                      onClick={() => handlePaperClick(item)}
                      onDownload={(e) => handlePaperDownload(item, e)}
                    />
                  ))}

                  {/* Duplicate set for seamless looping */}
                  {bottomRowItems.map((item, index) => (
                    <LiteratureCard
                      key={`bottom-dup1-${item.id}-${index}`}
                      item={item}
                      onClick={() => handlePaperClick(item)}
                      onDownload={(e) => handlePaperDownload(item, e)}
                    />
                  ))}

                  {/* Third set for extra coverage */}
                  {bottomRowItems.map((item, index) => (
                    <LiteratureCard
                      key={`bottom-dup2-${item.id}-${index}`}
                      item={item}
                      onClick={() => handlePaperClick(item)}
                      onDownload={(e) => handlePaperDownload(item, e)}
                    />
                  ))}
                </motion.div>
              </div>

              {/* Gradient overlays */}
              <div className="absolute top-0 bottom-0 left-0 w-16 bg-gradient-to-r from-background to-transparent z-10"></div>
              <div className="absolute top-0 bottom-0 right-0 w-16 bg-gradient-to-l from-background to-transparent z-10"></div>
            </div>

            <div className="text-center mt-6">
              <p className="text-sm text-muted-foreground italic">
                Hover over the carousel to pause scrolling. Click on a paper to preview or download.
              </p>
            </div>
          </>
        ) : (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">No papers found in this category.</p>
          </div>
        )}
      </div>

      {/* Paper Preview Modal */}
      {previewOpen && selectedPaper && (
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl">{selectedPaper.title}</DialogTitle>
              <DialogDescription className="text-base font-medium">
                {selectedPaper.authors} • {selectedPaper.journal}, {selectedPaper.year}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 my-4">
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-1">Abstract</h4>
                <p className="text-foreground">{selectedPaper.abstract}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-1">DOI</h4>
                <p className="text-foreground">{selectedPaper.doi}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-1">Category</h4>
                <span className="inline-block px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                  {selectedPaper.category}
                </span>
              </div>

              <PdfPreview pdfUrl={selectedPaper.pdfUrl} onPdfLoaded={handlePdfLoaded} />
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setPreviewOpen(false)}>
                Close
              </Button>
              <Button
                onClick={(e) => handlePaperDownload(selectedPaper, e)}
                disabled={!pdfBlob || downloading}
              >
                <Download className="h-4 w-4 mr-2" />
                {downloading ? 'Downloading...' : 'Download Paper'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Report Modal */}
      {reportModalOpen && reportData && (
        <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen} className="max-w-6xl">
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">Literature Analysis Report</DialogTitle>
              <DialogDescription className="text-base">
                Comprehensive analysis of selected papers on {searchQuery || "materials science"}
              </DialogDescription>
            </DialogHeader>

            <div className="my-6">
              <LiteratureReport reportData={reportData} />
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setReportModalOpen(false)}>
                Close
              </Button>
              <Button>
                <Download className="h-4 w-4 mr-2" />
                Download Full Report
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}

// Enhanced Literature Card component with preview and download options
function LiteratureCard({ item, onClick, onDownload }) {
  return (
    <motion.div
      className="min-w-[300px] bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
      whileHover={{
        y: -10,
        scale: 1.02,
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
      }}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-primary/10 rounded-full">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-foreground line-clamp-2">{item.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{item.authors}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {item.journal}, {item.year}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <span className="inline-block px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
              {item.category}
            </span>

            <div className="flex gap-2">
              <button
                className="p-1 rounded-full hover:bg-primary/10 transition-colors"
                onClick={(e) => {
                  e.stopPropagation()
                  onClick()
                }}
                title="Preview"
              >
                <Eye className="h-4 w-4 text-primary" />
              </button>

              <button
                className="p-1 rounded-full hover:bg-primary/10 transition-colors"
                onClick={onDownload}
                title="Download"
              >
                <Download className="h-4 w-4 text-primary" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// Export components for use in other files
export { LiteratureCard }

