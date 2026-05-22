import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'ホーム', exact: true },
  { to: '/quiz/setup', label: '1次試験' },
  { to: '/written/second', label: '2次試験' },
  { to: '/written/third', label: '3次試験' },
  { to: '/study', label: 'テキスト' },
  { to: '/history', label: '学習履歴' },
]

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <NavLink to="/" className="font-bold text-blue-700 text-sm">
            PRプランナー試験対策
          </NavLink>
          <nav className="flex gap-1 overflow-x-auto">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  )
}
