import React from 'react';
import TreeNode from './TreeNode';

function ElementList({ svgTree, selectedEl, selectElement, stylesByElementId, hierarchy, maxTime, animationTime, currentTime, setCurrentTime }) {
    return (
        <div id="elementList">
            Element List
            
            <table id="svgContents">
                <thead>
                    <tr>
                        <th>Element</th>
                        <th><input id="timelineControlInput"
                        type="range"
                        min="0"
                        max={maxTime}
                        value={currentTime}
                        onChange={(e) => setCurrentTime(parseInt(e.target.value))}
                        />
                    </th>
                    </tr>
                </thead>
                <tbody>
                    {svgTree.map(node => (
                        <TreeNode
                        key={node.id}
                        node={node}
                        selectedEl={selectedEl}
                        onSelect={selectElement}
                        hierarchy = {hierarchy+1}
                        maxTime={maxTime}
                        animationTime={animationTime}
                        />
                    ))}
                </tbody>
            </table>
            {selectedEl && stylesByElementId[selectedEl] && (
                <div className="appliedRules">
                    <h4>Applied Rules:</h4>
                    <pre>{JSON.stringify(stylesByElementId[selectedEl], null, 2)}</pre>
                </div>
            )}
            
        </div>
    );
}
export default ElementList;