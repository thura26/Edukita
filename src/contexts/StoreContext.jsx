import {
  createContext,
  useCallback,
  useContext,
  useMemo,
} from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from './AuthContext'
import {
  addToCart,
  fetchCart,
  fetchWishlist,
  removeFromCart,
  toggleWishlist,
} from '../lib/api'
import { errorMessage } from '../lib/utils'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const userId = user?.id

  const cartQuery = useQuery({
    queryKey: ['cart', userId],
    queryFn: () => fetchCart(userId),
    enabled: Boolean(userId),
  })

  const wishlistQuery = useQuery({
    queryKey: ['wishlist', userId],
    queryFn: () => fetchWishlist(userId),
    enabled: Boolean(userId),
  })

  const cart = useMemo(() => cartQuery.data || [], [cartQuery.data])
  const wishlist = useMemo(() => wishlistQuery.data || [], [wishlistQuery.data])

  const wishlistIds = useMemo(
    () => new Set(wishlist.map((item) => item.course_id)),
    [wishlist]
  )
  const cartIds = useMemo(() => new Set(cart.map((item) => item.course_id)), [cart])

  const invalidateCart = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ['cart', userId] }),
    [queryClient, userId]
  )
  const invalidateWishlist = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ['wishlist', userId] }),
    [queryClient, userId]
  )

  const addCourseToCart = useCallback(
    async (courseId) => {
      if (!userId) return
      try {
        await addToCart(userId, courseId)
        await invalidateCart()
        toast.success('Added to cart')
      } catch (error) {
        toast.error(errorMessage(error, 'Could not add this course to your cart.'))
      }
    },
    [userId, invalidateCart]
  )

  const removeCourseFromCart = useCallback(
    async (courseId, { silent = false } = {}) => {
      if (!userId) return
      try {
        await removeFromCart(userId, courseId)
        await invalidateCart()
        if (!silent) toast.success('Removed from cart')
      } catch (error) {
        toast.error(errorMessage(error, 'Could not remove this course from your cart.'))
      }
    },
    [userId, invalidateCart]
  )

  const toggleCourseWishlist = useCallback(
    async (courseId) => {
      if (!userId) return
      const isSaved = wishlistIds.has(courseId)
      try {
        await toggleWishlist(userId, courseId, !isSaved)
        await invalidateWishlist()
        toast.success(isSaved ? 'Removed from wishlist' : 'Saved to wishlist')
      } catch (error) {
        toast.error(errorMessage(error, 'Could not update your wishlist.'))
      }
    },
    [userId, wishlistIds, invalidateWishlist]
  )

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      wishlistIds,
      cartIds,
      cartCount: cart.length,
      wishlistCount: wishlist.length,
      cartLoading: cartQuery.isLoading,
      wishlistLoading: wishlistQuery.isLoading,
      addCourseToCart,
      removeCourseFromCart,
      toggleCourseWishlist,
      invalidateCart,
      invalidateWishlist,
    }),
    [
      cart,
      wishlist,
      wishlistIds,
      cartIds,
      cartQuery.isLoading,
      wishlistQuery.isLoading,
      addCourseToCart,
      removeCourseFromCart,
      toggleCourseWishlist,
      invalidateCart,
      invalidateWishlist,
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}
