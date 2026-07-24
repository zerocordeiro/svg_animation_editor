import React from 'react';
import TreeNode from './TreeNode';

function ElementList({ svgTree, selectedEl, selectElement, stylesByElementId }) {
    return (
        <div id="elementList">
            Element List
            <span id="svgContents">
                <ul>
                    {svgTree.map(node => (
                        <TreeNode
                            key={node.id}
                            node={node}
                            selectedEl={selectedEl}
                            onSelect={selectElement}
                        />
                    ))}
                </ul>
            </span>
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