interface Props {
  label: string
  selected: boolean
}

function MenuItem({ label, selected }: Props) {
  return (
    <li className={`menu-item${selected ? ' menu-item--selected' : ''}`}>
      <span className="menu-item-arrow">{selected ? '▶' : '  '}</span>
      {label}
    </li>
  )
}

export default MenuItem
