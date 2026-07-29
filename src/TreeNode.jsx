function TreeNode({ node, level = 0, selectedEl, onSelect, hierarchy }) {
    return (
        <>
            <tr className={`tableline collapsableList_${hierarchy}`}>
                <td
                    data-elid={node.id}
                    className={selectedEl === node.id ? 'selectedButton' : ''}
                    onClick={() => onSelect(node.id)}
                    style={{ marginLeft: `${level * 12}px` }}
                    >
                    {node.tag}: {node.id}
                </td>
                <td id={`timelineControl_${node.id}`} className="elTimelineContainer" >
                    <span className="timelineElement" data-elid={node.id}>

                    </span>

                </td>
            </tr>
            {node.children?.length > 0 && (
                node.children.map(child => (
                    <TreeNode
                    key={child.id}
                    node={child}
                    level={level + 1}
                    selectedEl={selectedEl}
                    onSelect={onSelect}
                    hierarchy = {hierarchy+1}
                    />
                ))
            )}
        </>
    );
}
export default TreeNode;