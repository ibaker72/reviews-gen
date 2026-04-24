import Link from 'next/link'
import { Star } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
          <Star className="w-4 h-4 text-white fill-white" />
        </div>
        <span className="font-bold text-gray-900 text-xl">ReviewGen</span>
      </Link>
      {children}
    </div>
  )
}
