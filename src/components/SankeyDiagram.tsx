import React, { useMemo } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal, SankeyNode, SankeyLink } from 'd3-sankey';

interface SankeyData {
  nodes: { name: string; color: string }[];
  links: { source: number; target: number; value: number }[];
}

interface NodeExtra {
  name: string;
  color: string;
}

interface LinkExtra {}

const SankeyDiagram = ({ width = 600, height = 300 }: { width?: number; height?: number }) => {
  const data: SankeyData = useMemo(() => ({
    nodes: [
      { name: 'Water Supply', color: '#00ffff' },
      { name: 'Wastewater', color: '#00ff88' },
      { name: 'Reclamation', color: '#00ff00' },
      { name: 'Losses', color: '#ff4444' }
    ],
    links: [
      { source: 0, target: 1, value: 80 },
      { source: 0, target: 3, value: 20 },
      { source: 1, target: 2, value: 60 },
      { source: 1, target: 3, value: 20 }
    ]
  }), []);

  const { nodes, links } = useMemo(() => {
    const sankeyGenerator = sankey<NodeExtra, LinkExtra>()
      .nodeWidth(15)
      .nodePadding(10)
      .extent([[1, 1], [width - 1, height - 6]]);

    return sankeyGenerator(data as any);
  }, [data, width, height]);

  return (
    <svg width={width} height={height} className="overflow-visible">
      <g>
        {links.map((link: any, i: number) => (
          <path
            key={i}
            d={sankeyLinkHorizontal()(link) || ''}
            fill="none"
            stroke={nodes[link.source.index].color}
            strokeOpacity={0.2}
            strokeWidth={Math.max(1, link.width)}
          />
        ))}
      </g>
      <g>
        {nodes.map((node: any, i: number) => (
          <g key={i}>
            <rect
              x={node.x0}
              y={node.y0}
              width={node.x1 - node.x0}
              height={node.y1 - node.y0}
              fill={node.color}
              rx={2}
            />
            <text
              x={node.x0 < width / 2 ? node.x1 + 6 : node.x0 - 6}
              y={(node.y1 + node.y0) / 2}
              dy="0.35em"
              textAnchor={node.x0 < width / 2 ? 'start' : 'end'}
              className="text-[10px] font-black uppercase tracking-widest fill-white/60"
            >
              {node.name}
            </text>
            <text
              x={node.x0 < width / 2 ? node.x1 + 6 : node.x0 - 6}
              y={(node.y1 + node.y0) / 2 + 12}
              dy="0.35em"
              textAnchor={node.x0 < width / 2 ? 'start' : 'end'}
              className="text-[12px] font-black fill-cyan-400"
            >
              {Math.round(node.value)}%
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
};

export default SankeyDiagram;
