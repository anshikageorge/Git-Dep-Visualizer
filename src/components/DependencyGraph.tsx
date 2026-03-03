import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

interface DependencyGraphProps {
  rootNode: string;
  dependencies: string[];
  isDarkMode: boolean;
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string;
  target: string;
}

const DependencyGraph: React.FC<DependencyGraphProps> = ({ rootNode, dependencies, isDarkMode }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !rootNode) return;

    const width = 800;
    const height = 600;

    // Clear previous SVG content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height])
      .attr("style", "max-width: 100%; height: auto;");

    const nodes: Node[] = [
      { id: rootNode, group: 1 },
      ...dependencies.map(dep => ({ id: dep, group: 2 }))
    ];

    const links: Link[] = dependencies.map(dep => ({
      source: rootNode,
      target: dep
    }));

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("x", d3.forceX(width / 2).strength(0.1))
      .force("y", d3.forceY(height / 2).strength(0.1));

    const link = svg.append("g")
      .attr("stroke", isDarkMode ? "#4b5563" : "#9ca3af")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 2);

    const node = svg.append("g")
      .attr("stroke", isDarkMode ? "#1f2937" : "#fff")
      .attr("stroke-width", 1.5)
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<SVGGElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended) as any);

    node.append("circle")
      .attr("r", d => d.group === 1 ? 12 : 8)
      .attr("fill", d => d.group === 1 ? "#3b82f6" : "#10b981");

    node.append("text")
      .attr("x", 12)
      .attr("y", 4)
      .text(d => d.id)
      .attr("font-size", "12px")
      .attr("fill", isDarkMode ? "#f3f4f6" : "#1f2937")
      .attr("style", "pointer-events: none; font-family: sans-serif;");

    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as any).x)
        .attr("y1", d => (d.source as any).y)
        .attr("x2", d => (d.target as any).x)
        .attr("y2", d => (d.target as any).y);

      node
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return () => simulation.stop();
  }, [rootNode, dependencies, isDarkMode]);

  return (
    <div className="w-full overflow-hidden bg-white/5 dark:bg-black/20 rounded-xl border border-white/10 backdrop-blur-sm">
      <svg ref={svgRef} className="w-full h-[600px]" />
    </div>
  );
};

export default DependencyGraph;
