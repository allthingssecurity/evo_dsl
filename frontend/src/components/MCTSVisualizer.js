import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as d3 from 'd3';

const MCTSVisualizer = ({ data, onComplete }) => {
  const svgRef = useRef();
  const [currentIteration, setCurrentIteration] = useState(0);
  const [selectedNode, setSelectedNode] = useState(null);
  const [animationSpeed, setAnimationSpeed] = useState(1000);
  const [isPlaying, setIsPlaying] = useState(false);

  // Mock MCTS data if no real data provided
  const mockData = {
    iterations: [
      {
        iteration: 1,
        phase: 'selection',
        selectedPath: [1],
        tree: {
          nodes: [
            { id: 1, action: 'ROOT', fitness: 0, visits: 0, x: 0, y: 0, parent: null }
          ],
          links: []
        }
      },
      {
        iteration: 1,
        phase: 'expansion',
        newNodes: [2, 3, 4],
        tree: {
          nodes: [
            { id: 1, action: 'ROOT', fitness: 0, visits: 1, x: 0, y: 0, parent: null },
            { id: 2, action: 'ADD_ENTITY(Employee)', fitness: 0, visits: 0, x: -200, y: 100, parent: 1 },
            { id: 3, action: 'ADD_ENTITY(Department)', fitness: 0, visits: 0, x: 0, y: 100, parent: 1 },
            { id: 4, action: 'ADD_SERVICE(CatalogService)', fitness: 0, visits: 0, x: 200, y: 100, parent: 1 }
          ],
          links: [
            { source: 1, target: 2 },
            { source: 1, target: 3 },
            { source: 1, target: 4 }
          ]
        }
      },
      {
        iteration: 1,
        phase: 'evaluation',
        evaluatedNode: 2,
        fitness: 0.555,
        tree: {
          nodes: [
            { id: 1, action: 'ROOT', fitness: 0, visits: 1, x: 0, y: 0, parent: null },
            { id: 2, action: 'ADD_ENTITY(Employee)', fitness: 0.555, visits: 1, x: -200, y: 100, parent: 1 },
            { id: 3, action: 'ADD_ENTITY(Department)', fitness: 0, visits: 0, x: 0, y: 100, parent: 1 },
            { id: 4, action: 'ADD_SERVICE(CatalogService)', fitness: 0, visits: 0, x: 200, y: 100, parent: 1 }
          ],
          links: [
            { source: 1, target: 2 },
            { source: 1, target: 3 },
            { source: 1, target: 4 }
          ]
        }
      },
      {
        iteration: 1,
        phase: 'backpropagation',
        backpropPath: [2, 1],
        tree: {
          nodes: [
            { id: 1, action: 'ROOT', fitness: 0.555, visits: 2, x: 0, y: 0, parent: null },
            { id: 2, action: 'ADD_ENTITY(Employee)', fitness: 0.555, visits: 1, x: -200, y: 100, parent: 1 },
            { id: 3, action: 'ADD_ENTITY(Department)', fitness: 0, visits: 0, x: 0, y: 100, parent: 1 },
            { id: 4, action: 'ADD_SERVICE(CatalogService)', fitness: 0, visits: 0, x: 200, y: 100, parent: 1 }
          ],
          links: [
            { source: 1, target: 2 },
            { source: 1, target: 3 },
            { source: 1, target: 4 }
          ]
        }
      },
      // Second iteration - expand best node
      {
        iteration: 2,
        phase: 'selection',
        selectedPath: [1, 2],
        tree: {
          nodes: [
            { id: 1, action: 'ROOT', fitness: 0.555, visits: 2, x: 0, y: 0, parent: null },
            { id: 2, action: 'ADD_ENTITY(Employee)', fitness: 0.555, visits: 1, x: -200, y: 100, parent: 1 },
            { id: 3, action: 'ADD_ENTITY(Department)', fitness: 0, visits: 0, x: 0, y: 100, parent: 1 },
            { id: 4, action: 'ADD_SERVICE(CatalogService)', fitness: 0, visits: 0, x: 200, y: 100, parent: 1 }
          ],
          links: [
            { source: 1, target: 2 },
            { source: 1, target: 3 },
            { source: 1, target: 4 }
          ]
        }
      },
      {
        iteration: 2,
        phase: 'expansion',
        newNodes: [5, 6],
        tree: {
          nodes: [
            { id: 1, action: 'ROOT', fitness: 0.555, visits: 2, x: 0, y: 0, parent: null },
            { id: 2, action: 'ADD_ENTITY(Employee)', fitness: 0.555, visits: 1, x: -200, y: 100, parent: 1 },
            { id: 3, action: 'ADD_ENTITY(Department)', fitness: 0, visits: 0, x: 0, y: 100, parent: 1 },
            { id: 4, action: 'ADD_SERVICE(CatalogService)', fitness: 0, visits: 0, x: 200, y: 100, parent: 1 },
            { id: 5, action: 'ADD_PROPERTY(name)', fitness: 0, visits: 0, x: -300, y: 200, parent: 2 },
            { id: 6, action: 'ADD_ASSOCIATION(dept)', fitness: 0, visits: 0, x: -100, y: 200, parent: 2 }
          ],
          links: [
            { source: 1, target: 2 },
            { source: 1, target: 3 },
            { source: 1, target: 4 },
            { source: 2, target: 5 },
            { source: 2, target: 6 }
          ]
        }
      }
    ]
  };

  const mctsData = data || mockData;

  // Auto-start animation when real data is received
  useEffect(() => {
    if (data && data.iterations && data.iterations.length > 0 && !isPlaying) {
      // Small delay then auto-start the animation
      setTimeout(() => {
        playAnimation();
      }, 500);
    }
  }, [data, isPlaying]);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const containerWidth = svgRef.current.parentElement.clientWidth || 1000;
    const width = Math.max(containerWidth, 1000);
    const height = 700; // Increased height

    svg.attr('width', width).attr('height', height)
       .attr('viewBox', `0 0 ${width} ${height}`)
       .style('max-width', '100%')
       .style('height', 'auto');

    // Clear previous content
    svg.selectAll('*').remove();

    // Create main group with zoom capability
    const g = svg.append('g')
      .attr('transform', `translate(${width/2}, 80)`);

    // Add zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    
    svg.call(zoom);

    // Add arrow markers for reward flow
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 8)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#667eea');

    if (currentIteration < mctsData.iterations.length) {
      renderIteration(g, mctsData.iterations[currentIteration], width, height);
    }

  }, [currentIteration, mctsData]);

  const renderIteration = (g, iterationData, width, height) => {
    const { tree, phase, selectedPath, backpropPath, evaluatedNode, newNodes } = iterationData;
    
    // Create a better tree layout
    const treeLayout = d3.tree()
      .size([width - 200, height - 200])
      .separation((a, b) => (a.parent === b.parent ? 1 : 2) / a.depth);
    
    // Convert to hierarchy and calculate positions
    const hierarchy = d3.stratify()
      .id(d => d.id)
      .parentId(d => d.parent)
      (tree.nodes);
    
    const treeData = treeLayout(hierarchy);
    
    // Update node positions with layout
    const positionedNodes = tree.nodes.map(node => {
      const layoutNode = treeData.descendants().find(d => d.id == node.id);
      return {
        ...node,
        x: layoutNode ? layoutNode.x - (width/2 - 100) : node.x,
        y: layoutNode ? layoutNode.y - 40 : node.y
      };
    });

    // Render links first (so they appear behind nodes)
    const links = g.selectAll('.link')
      .data(tree.links)
      .join('line')
      .attr('class', 'link')
      .attr('x1', d => {
        const source = positionedNodes.find(n => n.id === d.source);
        return source ? source.x : 0;
      })
      .attr('y1', d => {
        const source = positionedNodes.find(n => n.id === d.source);
        return source ? source.y : 0;
      })
      .attr('x2', d => {
        const target = positionedNodes.find(n => n.id === d.target);
        return target ? target.x : 0;
      })
      .attr('y2', d => {
        const target = positionedNodes.find(n => n.id === d.target);
        return target ? target.y : 0;
      })
      .style('stroke', '#a0aec0')
      .style('stroke-width', 2)
      .style('opacity', 0.6);

    // Highlight active paths based on phase
    if (phase === 'selection' && selectedPath) {
      links.style('stroke', d => {
        const source = positionedNodes.find(n => n.id === d.source);
        const target = positionedNodes.find(n => n.id === d.target);
        const isInPath = selectedPath.includes(source?.id) && selectedPath.includes(target?.id);
        return isInPath ? '#667eea' : '#a0aec0';
      })
      .style('stroke-width', d => {
        const source = positionedNodes.find(n => n.id === d.source);
        const target = positionedNodes.find(n => n.id === d.target);
        const isInPath = selectedPath.includes(source?.id) && selectedPath.includes(target?.id);
        return isInPath ? 4 : 2;
      });
    }

    if (phase === 'backpropagation' && backpropPath) {
      // Add animated reward flow
      links.each(function(d) {
        const source = positionedNodes.find(n => n.id === d.source);
        const target = positionedNodes.find(n => n.id === d.target);
        const isInPath = backpropPath.includes(source?.id) && backpropPath.includes(target?.id);
        
        if (isInPath) {
          d3.select(this)
            .style('stroke', '#f56565')
            .style('stroke-width', 4)
            .attr('marker-end', 'url(#arrowhead)');
          
          // Add flowing animation
          const line = d3.select(this);
          const totalLength = line.node().getTotalLength();
          
          line.style('stroke-dasharray', totalLength + ' ' + totalLength)
            .style('stroke-dashoffset', totalLength)
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .style('stroke-dashoffset', 0);
        }
      });
    }

    // Render nodes
    const nodeGroups = g.selectAll('.node-group')
      .data(positionedNodes)
      .join('g')
      .attr('class', 'node-group')
      .attr('transform', d => `translate(${d.x}, ${d.y})`)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        setSelectedNode(d);
      });

    // Node circles
    nodeGroups.selectAll('circle')
      .data(d => [d])
      .join('circle')
      .attr('r', d => Math.max(20, 10 + d.visits * 3))
      .style('fill', d => {
        if (phase === 'evaluation' && d.id === evaluatedNode) return '#f6ad55';
        if (phase === 'expansion' && newNodes && newNodes.includes(d.id)) return '#68d391';
        if (phase === 'selection' && selectedPath && selectedPath.includes(d.id)) return '#667eea';
        if (phase === 'backpropagation' && backpropPath && backpropPath.includes(d.id)) return '#f56565';
        return d.visits > 0 ? '#a0aec0' : '#e2e8f0';
      })
      .style('stroke', '#2d3748')
      .style('stroke-width', 2)
      .transition()
      .duration(500)
      .style('opacity', 1);

    // Fitness text inside nodes
    nodeGroups.selectAll('.fitness-text')
      .data(d => d.fitness > 0 ? [d] : [])
      .join('text')
      .attr('class', 'fitness-text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .style('fill', 'white')
      .style('font-size', '10px')
      .style('font-weight', 'bold')
      .text(d => d.fitness ? d.fitness.toFixed(2) : '');

    // Node labels
    nodeGroups.selectAll('.node-label')
      .data(d => [d])
      .join('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', '40px')
      .style('fill', '#2d3748')
      .style('font-size', '11px')
      .style('font-weight', '500')
      .text(d => {
        if (d.action === 'ROOT') return 'ROOT';
        // Handle the new simplified action names
        const action = d.action;
        return action.length > 15 ? action.substring(0, 15) + '...' : action;
      });

    // Visits count
    nodeGroups.selectAll('.visits-text')
      .data(d => d.visits > 0 ? [d] : [])
      .join('text')
      .attr('class', 'visits-text')
      .attr('text-anchor', 'middle')
      .attr('dy', '55px')
      .style('fill', '#718096')
      .style('font-size', '9px')
      .text(d => `visits: ${d.visits}`);
  };

  const playAnimation = async () => {
    setIsPlaying(true);
    
    for (let i = 0; i <= mctsData.iterations.length; i++) {
      setCurrentIteration(i);
      await new Promise(resolve => setTimeout(resolve, animationSpeed));
      
      if (i === mctsData.iterations.length) {
        setTimeout(() => {
          setIsPlaying(false);
          onComplete && onComplete();
        }, 1000);
      }
    }
  };

  const resetAnimation = () => {
    setCurrentIteration(0);
    setIsPlaying(false);
  };

  const currentData = mctsData.iterations[currentIteration];

  return (
    <div>
      {/* Controls */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '20px',
        padding: '16px',
        background: '#f7fafc',
        borderRadius: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            className="button"
            onClick={playAnimation}
            disabled={isPlaying}
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            {isPlaying ? 'Playing...' : 'Play Animation'}
          </button>
          
          <button 
            className="button"
            onClick={resetAnimation}
            style={{ 
              padding: '8px 16px', 
              fontSize: '14px',
              background: '#a0aec0' 
            }}
          >
            Reset
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '14px', color: '#4a5568' }}>Speed:</label>
            <input
              type="range"
              min="200"
              max="2000"
              value={animationSpeed}
              onChange={(e) => setAnimationSpeed(parseInt(e.target.value))}
              style={{ width: '100px' }}
            />
            <span style={{ fontSize: '12px', color: '#718096' }}>
              {(animationSpeed / 1000).toFixed(1)}s
            </span>
          </div>
        </div>

        {currentData && (
          <div style={{ fontSize: '14px', color: '#4a5568' }}>
            <strong>Iteration {currentData.iteration}</strong> - 
            <span style={{ 
              marginLeft: '8px',
              padding: '4px 8px',
              borderRadius: '4px',
              background: getPhaseColor(currentData.phase),
              color: 'white',
              fontSize: '12px'
            }}>
              {currentData.phase.toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Tree Visualization */}
      <div className="tree-container" style={{ 
        width: '100%', 
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        background: '#fafafa',
        position: 'relative'
      }}>
        <svg ref={svgRef}></svg>
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          fontSize: '12px',
          color: '#718096',
          background: 'rgba(255,255,255,0.9)',
          padding: '4px 8px',
          borderRadius: '4px'
        }}>
          💡 Drag to pan, scroll to zoom
        </div>
      </div>

      {/* Selected Node Info */}
      {selectedNode && (
        <motion.div
          className="card"
          style={{ 
            marginTop: '20px',
            background: '#edf2f7',
            border: '2px solid #667eea'
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h4 style={{ margin: '0 0 12px 0', color: '#2d3748' }}>
            Node Details
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <strong>Action:</strong> {selectedNode.action}
            </div>
            <div>
              <strong>Fitness:</strong> {selectedNode.fitness ? selectedNode.fitness.toFixed(3) : 'N/A'}
            </div>
            <div>
              <strong>Visits:</strong> {selectedNode.visits}
            </div>
            <div>
              <strong>UCB1:</strong> {calculateUCB1(selectedNode, mctsData.iterations[currentIteration]?.tree)?.toFixed(3) || 'N/A'}
            </div>
          </div>
        </motion.div>
      )}

      {/* Legend */}
      <div style={{ 
        marginTop: '16px', 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: '16px',
        fontSize: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#667eea' }}></div>
          Selection
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#68d391' }}></div>
          Expansion
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f6ad55' }}></div>
          Evaluation
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f56565' }}></div>
          Backpropagation
        </div>
      </div>
    </div>
  );
};

function getPhaseColor(phase) {
  switch (phase) {
    case 'selection': return '#667eea';
    case 'expansion': return '#68d391';
    case 'evaluation': return '#f6ad55';
    case 'backpropagation': return '#f56565';
    default: return '#a0aec0';
  }
}

function calculateUCB1(node, tree) {
  if (!tree || node.visits === 0) return 0;
  
  const parent = tree.nodes.find(n => n.id === node.parent);
  if (!parent || parent.visits === 0) return node.fitness;
  
  const exploitation = node.fitness;
  const exploration = Math.sqrt(2 * Math.log(parent.visits) / node.visits);
  return exploitation + exploration;
}

export default MCTSVisualizer;