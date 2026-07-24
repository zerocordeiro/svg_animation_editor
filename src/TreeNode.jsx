function TreeNode({ node, level = 0, selectedEl, onSelect }) {
    return (
        <li>
            <button
                data-elid={node.id}
                className={selectedEl === node.id ? 'selectedButton' : ''}
                onClick={() => onSelect(node.id)}
                style={{ marginLeft: `${level * 12}px` }}
            >
                {node.tag}: {node.id}
            </button>

            {node.children?.length > 0 && (
                <ul className="collapsableList" >
                    {node.children.map(child => (
                        <TreeNode
                            key={child.id}
                            node={child}
                            level={level + 1}
                            selectedEl={selectedEl}
                            onSelect={onSelect}
                        />
                    ))}
                </ul>
            )}
        </li>
    );
}
export default TreeNode;