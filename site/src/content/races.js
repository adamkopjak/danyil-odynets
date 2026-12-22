// Race data shared by both languages. Times in the results are official finish times.
import barcelona2022 from '../photos/barcelona-2022.webp'
import nice2023 from '../photos/nice-2023.webp'
import klagenfurt2024 from '../photos/klagenfurt-2024.webp'
import frankfurt2024 from '../photos/frankfurt-2024.webp'
import stPoelten2025 from '../photos/st-poelten-2025.webp'
import frankfurt2025 from '../photos/frankfurt-2025.webp'
import nice2025 from '../photos/nice-2025.webp'
import klagenfurt2026 from '../photos/klagenfurt-2026.webp'
import kalmar2026 from '../photos/kalmar-2026.webp'
import almere2026 from '../photos/almere-2026.webp'
import salou2026 from '../photos/salou-2026.webp'

// His development, one step per year, oldest first. The big year in the middle of the page rolls through these.
export const STEPS = [
  { id: 'barcelona2022', year: 2022, img: barcelona2022 },
  { id: 'nice2023', year: 2023, img: nice2023 },
  { id: 'frankfurt2024', year: 2024, img: frankfurt2024 },
  { id: 'titles2025', year: 2025, img: frankfurt2025 },
  { id: 'kalmar2026', year: 2026, img: kalmar2026 },
  { id: 'almere2026', year: 2026, img: almere2026 },
]

// Where it leads: the world elite within the next two years.
export const GOAL = { id: 'elite', year: 2028 }

// Complete results, newest first. Add a new race at the top.
export const RESULTS = [
  { id: 'almere2026', year: 2026, distance: 'full', time: '8:09:02', best: true, img: almere2026 },
  { id: 'kalmar2026', year: 2026, distance: 'full', time: '8:20:45', img: kalmar2026 },
  { id: 'klagenfurt2026', year: 2026, distance: 'full', time: '8:24:19', img: klagenfurt2026 },
  { id: 'salou2026', year: 2026, distance: 'half', time: '3:56:30', img: salou2026 },
  { id: 'duathlon2026', year: 2026, distance: 'duathlon' },
  { id: 'nice2025', year: 2025, distance: 'full', time: '9:09:42', img: nice2025, win: true },
  { id: 'frankfurt2025', year: 2025, distance: 'full', time: '8:34:49', img: frankfurt2025, win: true },
  { id: 'stPoelten2025', year: 2025, distance: 'half', time: '4:12:31', img: stPoelten2025 },
  { id: 'frankfurt2024', year: 2024, distance: 'full', time: '8:58:18', img: frankfurt2024 },
  { id: 'klagenfurt2024', year: 2024, distance: 'full', time: '9:07:16', img: klagenfurt2024 },
  { id: 'nice2023', year: 2023, distance: 'full', time: '10:10:27', img: nice2023 },
  { id: 'barcelona2022', year: 2022, distance: 'full', time: '9:53:51', img: barcelona2022 },
]

export const CONTACT = {
  email: 'danilodynets@gmail.com',
  phone: '+43 677 62879125',
  instagram: 'danyilodynets',
  // Access key from web3forms.com, sent to Danyil's email. It is public, not a secret.
  // With a key the form sends straight to his inbox, without one it opens the visitor's mail app.
  formKey: '',
}
