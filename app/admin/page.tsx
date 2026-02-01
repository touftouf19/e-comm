export default function AdminPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 to-slate-800 text-white">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="space-y-8">
          <div>
            <h1 className="text-5xl font-bold mb-2">Super Admin Panel</h1>
            <p className="text-xl text-slate-400">Manage the entire platform</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {/* Users Management */}
            <div className="bg-slate-700 rounded-lg p-6 hover:bg-slate-600 transition">
              <h2 className="text-xl font-semibold mb-2">👥 Users</h2>
              <p className="text-slate-300 text-sm mb-4">
                Manage all users and their roles
              </p>
              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
              >
                View Users →
              </a>
            </div>

            {/* Tenants Management */}
            <div className="bg-slate-700 rounded-lg p-6 hover:bg-slate-600 transition">
              <h2 className="text-xl font-semibold mb-2">🏢 Tenants</h2>
              <p className="text-slate-300 text-sm mb-4">
                Manage organizations and accounts
              </p>
              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
              >
                View Tenants →
              </a>
            </div>

            {/* System Settings */}
            <div className="bg-slate-700 rounded-lg p-6 hover:bg-slate-600 transition">
              <h2 className="text-xl font-semibold mb-2">⚙️ Settings</h2>
              <p className="text-slate-300 text-sm mb-4">
                Configure system-wide settings
              </p>
              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
              >
                View Settings →
              </a>
            </div>

            {/* Analytics */}
            <div className="bg-slate-700 rounded-lg p-6 hover:bg-slate-600 transition">
              <h2 className="text-xl font-semibold mb-2">📊 Analytics</h2>
              <p className="text-slate-300 text-sm mb-4">
                Platform-wide analytics and reports
              </p>
              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
              >
                View Analytics →
              </a>
            </div>

            {/* Logs */}
            <div className="bg-slate-700 rounded-lg p-6 hover:bg-slate-600 transition">
              <h2 className="text-xl font-semibold mb-2">📝 Logs</h2>
              <p className="text-slate-300 text-sm mb-4">
                View system and audit logs
              </p>
              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
              >
                View Logs →
              </a>
            </div>

            {/* Support */}
            <div className="bg-slate-700 rounded-lg p-6 hover:bg-slate-600 transition">
              <h2 className="text-xl font-semibold mb-2">🆘 Support</h2>
              <p className="text-slate-300 text-sm mb-4">
                Handle support tickets and issues
              </p>
              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
              >
                View Support →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
