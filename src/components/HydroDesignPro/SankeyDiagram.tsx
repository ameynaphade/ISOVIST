
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal, sankeyCenter } from 'd3-sankey';
import { Activity } from 'lucide-react';
import { HydroOutputs } from '../../lib/hydroMath';

interface SankeyDiagramProps {
  outputs: HydroOutputs;
  isRecyclingFlushing: boolean;
  isRecyclingIrrigation: boolean;
}

export const SankeyDiagram = ({ outputs, isRecyclingFlushing, isRecyclingIrrigation }: SankeyDiagramProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 900;
    const height = 500;

    // Clear previous
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", "translate(60,60)");

    const nodes = [
      { name: "SOURCES", color: "#3C3633" },        // 0
      { name: "POTABLE STORAGE", color: "#A9B388" },     // 1
      { name: "CORE DEMAND", color: "#FAF9F6" },       // 2
      { name: "GREYWATER", color: "#A9B388" },       // 3
      { name: "BLACKWATER", color: "#3C3633" },      // 4
      { name: "STP REACTOR", color: "#A9B388" },             // 5
      { name: "RECYCLED NODE", color: "#A9B388" },    // 6
      { name: "FLUSHING", color: "#A9B388" },        // 7
      { name: "IRRIGATION", color: "#7A8355" },      // 8
      { name: "DISCHARGE", color: "#994D1C" }      // 9
    ];

    const links = [
      { source: 0, target: 1, value: outputs.freshWaterNeeded + 50 }, 
      { source: 1, target: 2, value: outputs.dailyIndoorDemand },
      { source: 1, target: 8, value: isRecyclingIrrigation ? 0 : outputs.dailyIrrigationDemand },
      { source: 2, target: 3, value: outputs.greywaterGenerated },
      { source: 2, target: 4, value: outputs.blackwaterGenerated },
      { source: 3, target: 5, value: outputs.greywaterGenerated },
      { source: 5, target: 6, value: outputs.treatedWaterAvailable },
      { source: 4, target: 9, value: outputs.blackwaterGenerated },
      { source: 6, target: 7, value: isRecyclingFlushing ? outputs.flushingDemand : 0 },
      { source: 6, target: 8, value: isRecyclingIrrigation ? outputs.dailyIrrigationDemand : 0 },
      { source: 6, target: 9, value: Math.max(0, outputs.treatedWaterAvailable - (isRecyclingFlushing ? outputs.flushingDemand : 0) - (isRecyclingIrrigation ? outputs.dailyIrrigationDemand : 0)) }
    ];

    const filteredLinks = links.filter(l => l.value > 0);

    const sankeyGenerator = sankey<any, any>()
      .nodeWidth(12)
      .nodePadding(30)
      .extent([[0, 0], [width - 120, height - 120]])
      .nodeAlign(sankeyCenter);

    const data = sankeyGenerator({
      nodes: nodes.map(d => Object.assign({}, d)),
      links: filteredLinks.map(d => Object.assign({}, d))
    });

    // Links with Gradient-like effect
    const link = svg.append("g")
      .selectAll("path")
      .data(data.links)
      .join("path")
      .attr("d", sankeyLinkHorizontal())
      .attr("fill", "none")
      .attr("stroke", d => {
        if (d.target.index === 6 || d.source.index === 6 || d.source.index === 5) return "#A9B388"; 
        if (d.source.index === 0 || d.target.index === 1) return "#3C3633";
        if (d.target.index === 9) return "#994D1C";
        return "#3C3633";
      })
      .attr("stroke-width", d => Math.max(1, d.width))
      .attr("stroke-opacity", 0.5)
      .style("mix-blend-mode", "multiply")
      .on("mouseover", function() { d3.select(this).attr("stroke-opacity", 0.8); })
      .on("mouseout", function() { d3.select(this).attr("stroke-opacity", 0.3); });

    // Nodes
    const node = svg.append("g")
      .selectAll("g")
      .data(data.nodes)
      .join("g");

    node.append("rect")
      .attr("x", d => d.x0)
      .attr("y", d => d.y0)
      .attr("height", d => d.y1 - d.y0)
      .attr("width", d => d.x1 - d.x0)
      .attr("fill", d => d.color)
      .attr("rx", 2)
      .attr("class", "cursor-pointer transition-all duration-300 hover:brightness-125")
      .append("title")
      .text(d => `${d.name}\n${(d.value / 1000).toFixed(1)} KLD`);

    node.append("text")
      .attr("x", d => d.x0 < width / 2 ? d.x1 + 14 : d.x0 - 14)
      .attr("y", d => (d.y1 + d.y0) / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", d => d.x0 < width / 2 ? "start" : "end")
      .text(d => d.name)
      .attr("font-size", "10px")
      .attr("font-weight", "900")
      .attr("fill", "#3C3633")
      .attr("class", "uppercase tracking-[0.2em] pointer-events-none");

    node.append("text")
      .attr("x", d => d.x0 < width / 2 ? d.x1 + 14 : d.x0 - 14)
      .attr("y", d => (d.y1 + d.y0) / 2 + 14)
      .attr("dy", "0.35em")
      .attr("text-anchor", d => d.x0 < width / 2 ? "start" : "end")
      .text(d => `${(d.value / 1000).toFixed(1)} KLD`)
      .attr("font-size", "8px")
      .attr("font-weight", "900")
      .attr("fill", "#3C3633")
      .attr("opacity", "0.4")
      .attr("class", "uppercase tracking-widest pointer-events-none italic");

  }, [outputs, isRecyclingFlushing, isRecyclingIrrigation]);

  return (
    <div className="w-full h-full bg-[#FAF9F6] p-12 rounded-sm flex flex-col shadow-sm relative overflow-hidden group border border-[#3C3633]/5">
      {/* Decorative Grid Overlay for Contrast */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[linear-gradient(to_right,#3C3633_1px,transparent_1px),linear-gradient(to_bottom,#3C3633_1px,transparent_1px)] bg-[size:50px_50px]" />
      
      <div className="flex justify-between items-center mb-12 border-b border-[#3C3633]/5 pb-10 relative z-10">
        <div>
          <h3 className="text-[12px] font-black tracking-[0.5em] text-[#3C3633] uppercase flex items-center gap-5">
            <Activity className="w-5 h-5 text-[#A9B388] animate-pulse" />
            Topological Mass Flow Analysis
          </h3>
          <p className="text-[10px] text-[#3C3633]/40 font-bold uppercase tracking-widest mt-2 italic">Real-Time Volumetric Distribution Analytics</p>
        </div>
        <div className="flex gap-8 text-[10px] font-black uppercase text-[#3C3633]/40 tracking-widest">
           <span className="flex items-center gap-3 pr-6 border-r border-[#3C3633]/10"><div className="w-3 h-3 rounded-sm bg-[#3C3633]" /> Potable</span>
           <span className="flex items-center gap-3 pr-6 border-r border-[#3C3633]/10"><div className="w-3 h-3 rounded-sm bg-[#A9B388]" /> Treated</span>
           <span className="flex items-center gap-3"><div className="w-3 h-3 rounded-sm bg-[#994D1C]" /> Discharge</span>
        </div>
      </div>
      <div className="flex-1 min-h-0 relative z-10">
        <svg ref={svgRef} className="w-full h-full" preserveAspectRatio="xMidYMid meet" />
      </div>
      <div className="mt-12 flex justify-between items-center text-[10px] font-black text-[#3C3633]/40 uppercase tracking-[0.3em] border-t border-[#3C3633]/5 pt-10 relative z-10">
        <span className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#3C3633] animate-pulse" />
          Grid Influx Matrix
        </span>
        <div className="px-5 py-3 bg-[#3C3633] text-[#FAF9F6] rounded-sm">
          RECYCLE COEFF: <span className="text-[#A9B388] font-black">{((outputs.treatedWaterAvailable / outputs.totalDailyDemand) * 100).toFixed(1)}%</span>
        </div>
        <span className="flex items-center gap-3">
          Environment Egress
          <div className="w-2 h-2 rounded-full bg-[#994D1C] animate-pulse" />
        </span>
      </div>
    </div>
  );
};
