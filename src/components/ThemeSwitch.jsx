import { useId } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { setTheme, useTheme } from '../lib/theme'

const options = [
  { value: 'auto', label: 'Auto', title: 'Wie das Gerät', icon: <Monitor size={18} /> },
  { value: 'light', label: 'Hell', title: 'Hell', icon: <Sun size={18} /> },
  { value: 'dark', label: 'Dunkel', title: 'Dunkel', icon: <Moon size={18} /> },
]

function ThemeSwitch() {
  const theme = useTheme()
  const name = useId()

  return (
    <div className="theme-switch" role="radiogroup" aria-label="Darstellung">
      {options.map(({ value, label, title, icon }) => (
        <label key={value} title={title}>
          <input type="radio" name={name} checked={theme === value} onChange={() => setTheme(value)} aria-label={title} />
          {icon}
          <span>{label}</span>
        </label>
      ))}
    </div>
  )
}

export default ThemeSwitch
