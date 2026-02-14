'use client'

import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { useEffect, useState } from "react"

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/login")
    }
    if (status === "authenticated") {
      fetchUserData()
    }
  }, [status])

  const fetchUserData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/user-team')
      const data = await response.json()
      setUser(data)
    } catch (error) {
      console.error('Error fetching user data:', error)
    }
    setLoading(false)
  }

  const handleGenerateTeam = async () => {
    setGenerating(true)
    try {
      const response = await fetch('/api/generate-team', {
        method: 'POST',
      })
      
      if (response.ok) {
        // Refresh user data to show new team
        await fetchUserData()
      } else {
        alert('Failed to generate team')
      }
    } catch (error) {
      console.error('Error generating team:', error)
      alert('Error generating team')
    }
    setGenerating(false)
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) return null

  const hasPicks = user.draftPicks?.length > 0

  // Group players by sport
  const playersBySport = (user.draftPicks || []).reduce((acc: any, pick: any) => {
    const sport = pick.player.sport
    if (!acc[sport]) acc[sport] = []
    acc[sport].push(pick.player)
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-600">
            Welcome, {user.name}! Team: {user.teamName}
          </p>
        </div>

        {!hasPicks ? (
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <h2 className="text-2xl font-semibold mb-4">No Team Yet</h2>
            <p className="text-gray-600 mb-6">
              Generate a random team to get started!
            </p>
            <button
              onClick={handleGenerateTeam}
              disabled={generating}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {generating ? 'Generating...' : 'Generate Random Team'}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Your Team ({user.draftPicks.length} players)</h2>
              <button
                onClick={handleGenerateTeam}
                disabled={generating}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {generating ? 'Generating...' : 'Regenerate Team'}
              </button>
            </div>

            {/* NFL Players */}
            {playersBySport.NFL && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-xl font-semibold mb-4 text-blue-600">
                  🏈 NFL ({playersBySport.NFL.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {playersBySport.NFL.map((player: any) => (
                    <div key={player.id} className="border rounded p-3">
                      <p className="font-semibold">{player.name}</p>
                      <p className="text-sm text-gray-600">{player.position} - {player.team}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NBA Players */}
            {playersBySport.NBA && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-xl font-semibold mb-4 text-orange-600">
                  🏀 NBA ({playersBySport.NBA.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {playersBySport.NBA.map((player: any) => (
                    <div key={player.id} className="border rounded p-3">
                      <p className="font-semibold">{player.name}</p>
                      <p className="text-sm text-gray-600">{player.position} - {player.team}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NHL Players */}
            {playersBySport.NHL && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-xl font-semibold mb-4 text-red-600">
                  🏒 NHL ({playersBySport.NHL.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {playersBySport.NHL.map((player: any) => (
                    <div key={player.id} className="border rounded p-3">
                      <p className="font-semibold">{player.name}</p>
                      <p className="text-sm text-gray-600">{player.position} - {player.team}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MLB Players */}
            {playersBySport.MLB && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-xl font-semibold mb-4 text-green-600">
                  ⚾ MLB ({playersBySport.MLB.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {playersBySport.MLB.map((player: any) => (
                    <div key={player.id} className="border rounded p-3">
                      <p className="font-semibold">{player.name}</p>
                      <p className="text-sm text-gray-600">{player.position} - {player.team}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}