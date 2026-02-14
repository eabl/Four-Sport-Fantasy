import { prisma } from '../lib/prisma'

async function testNFLPlayer() {
  console.log('Testing NFL API...\n')
  
  // Get one player
  const player = await prisma.player.findFirst({
    where: { sport: 'NFL', position: 'QB' }
  })
  
  if (!player) {
    console.log('No NFL player found')
    return
  }
  
  console.log(`Testing with: ${player.name} (${player.position})`)
  const espnId = player.externalId.replace('nfl-', '')
  console.log(`ESPN ID: ${espnId}`)
  
  const response = await fetch(
    `https://site.api.espn.com/apis/common/v3/sports/football/nfl/athletes/${espnId}/statistics`
  )
  
  console.log(`Response status: ${response.status}`)
  
  if (response.ok) {
    const data = await response.json()
    console.log('\nFull response structure:')
    console.log(JSON.stringify(data, null, 2))
  } else {
    console.log('Failed to fetch')
  }
}

async function testNBAPlayer() {
  console.log('\n\n========================================\n')
  console.log('Testing NBA API...\n')
  
  const player = await prisma.player.findFirst({
    where: { sport: 'NBA' }
  })
  
  if (!player) {
    console.log('No NBA player found')
    return
  }
  
  console.log(`Testing with: ${player.name}`)
  const espnId = player.externalId.replace('nba-', '')
  console.log(`ESPN ID: ${espnId}`)
  
  const response = await fetch(
    `https://site.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/${espnId}/statistics`
  )
  
  console.log(`Response status: ${response.status}`)
  
  if (response.ok) {
    const data = await response.json()
    console.log('\nFull response structure:')
    console.log(JSON.stringify(data, null, 2))
  } else {
    console.log('Failed to fetch')
  }
}

async function main() {
  await testNFLPlayer()
  await testNBAPlayer()
  await prisma.$disconnect()
}

main()