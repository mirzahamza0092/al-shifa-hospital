export interface Manager {
  id: string
  name: string
  role: string
  image: string
}

export const managers: Manager[] = [
  { id: '1', name: 'Dr.Tariq Saeed', role: 'Chair Person', image: '/images/tariq.png' },
  { id: '2', name: 'Dr.Sohail Ahmad', role: 'CEO', image: '/images/sohail.png' },
  { id: '3', name: 'Muhammad Farhan', role: 'Chief HR Officer', image: '/images/farhan.png' },
]