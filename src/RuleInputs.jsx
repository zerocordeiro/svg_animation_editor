function RuleInputs({ rule, state, onUpdate }) {
return (
    <span className="ruleSetter">
    <input
        id={rule.inputToggle}
        type="checkbox"
        className="ruleToggle"
        checked={state.enabled}
        onChange={(e) => onUpdate(rule.rule, { enabled: e.target.checked })}
    />
    <label htmlFor={rule.inputId}>{rule.inputLabel}:</label>
    <input
        id={rule.inputId}
        type={rule.inputType}
        className="ruleInput"
        list={rule.inputType === `options` && rule.options ? `optionsList_${rule.inputId}` : undefined}
        value={state.value}
        disabled={!state.enabled}
        {...rule.otherProps}
        onChange={(e) => onUpdate(rule.rule, { value: e.target.value })}
    />
    {/* if the input has an options list we will show it */}
    {rule.inputType === "options" && (
        <>
        <span className="clearInputBtn" onClick={() => onUpdate(rule.rule, { value: '' })}>X</span>
        <datalist id={`optionsList_${rule.inputId}`}>
        {rule.options.map(option => (
            <option key={option.value} value={option.value}>
            {option.label}
            </option>
        ))}
        </datalist>
        </>
    )}
    </span>
)
}
export default RuleInputs;