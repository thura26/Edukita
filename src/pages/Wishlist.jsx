import { Link } from 'react-router-dom'
import { Heart, Search } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import CourseCard from '../components/CourseCard'
import EmptyState from '../components/EmptyState'
import { CourseGridSkeleton } from '../components/Loaders'
import { useStore } from '../contexts/StoreContext'

export default function Wishlist() {
  const { wishlist, wishlistLoading } = useStore()
  const items = wishlist.filter((item) => item.course)

  return (
    <div>
      <PageHeader
        title="Wishlist"
        subtitle="Courses you saved to learn later."
        back={false}
      />

      {wishlistLoading ? (
        <CourseGridSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart on any course to save it here for later."
          action={
            <Link to="/courses" className="btn btn-primary btn-sm">
              <Search className="size-3.5" />
              Find courses
            </Link>
          }
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            {items.length} saved {items.length === 1 ? 'course' : 'courses'}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <CourseCard key={item.id} course={item.course} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
