import { supabase } from './supabase'

const COURSE_FIELDS = `
  id, title, slug, subtitle, description, outcomes, requirements,
  thumbnail_url, preview_video_url, price, original_price, level, language,
  duration_minutes, lessons_count, rating, rating_count, students_count,
  category_id, instructor_id, is_published, created_at,
  category:categories(id, name, slug, icon, color),
  instructor:instructors(id, name, title, bio, avatar_url)
`

function sortCurriculum(course) {
  if (!course?.sections) return course
  return {
    ...course,
    sections: [...course.sections]
      .sort((a, b) => a.position - b.position)
      .map((section) => ({
        ...section,
        lessons: [...(section.lessons || [])].sort((a, b) => a.position - b.position),
      })),
  }
}

/* ------------------------------------------------------------------ */
/* Catalogue                                                          */
/* ------------------------------------------------------------------ */

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

export async function fetchCategoryCounts() {
  const [{ data: categories, error: cErr }, { data: courses, error: coErr }] =
    await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('courses').select('category_id').eq('is_published', true),
    ])
  if (cErr) throw cErr
  if (coErr) throw coErr

  const counts = courses.reduce((acc, course) => {
    if (!course.category_id) return acc
    acc[course.category_id] = (acc[course.category_id] || 0) + 1
    return acc
  }, {})

  return categories.map((category) => ({
    ...category,
    course_count: counts[category.id] || 0,
  }))
}

export async function fetchCourses({
  search = '',
  categoryId,
  sort = 'popular',
  free = false,
  limit,
} = {}) {
  let query = supabase
    .from('courses')
    .select(COURSE_FIELDS)
    .eq('is_published', true)

  if (categoryId) query = query.eq('category_id', categoryId)
  if (free) query = query.eq('price', 0)

  const term = search.trim().replace(/[,()%]/g, ' ')
  if (term) {
    query = query.or(
      `title.ilike.%${term}%,subtitle.ilike.%${term}%,description.ilike.%${term}%`
    )
  }

  switch (sort) {
    case 'newest':
      query = query.order('created_at', { ascending: false })
      break
    case 'rating':
      query = query.order('rating', { ascending: false })
      break
    case 'price-asc':
      query = query.order('price', { ascending: true })
      break
    case 'price-desc':
      query = query.order('price', { ascending: false })
      break
    default:
      query = query.order('students_count', { ascending: false })
  }

  if (limit) query = query.limit(limit)

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function fetchCourseBySlug(slug) {
  const { data, error } = await supabase
    .from('courses')
    .select(
      `${COURSE_FIELDS},
       sections(id, course_id, title, position,
         lessons(id, section_id, title, video_url, duration_seconds, position, is_free_preview)
       )`
    )
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()

  if (error) throw error
  return sortCurriculum(data)
}

export async function fetchCourseById(id) {
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_FIELDS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchCourseCurriculum(id) {
  const { data, error } = await supabase
    .from('courses')
    .select(
      `${COURSE_FIELDS},
       sections(id, course_id, title, position,
         lessons(id, section_id, title, video_url, duration_seconds, position, is_free_preview)
       )`
    )
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return sortCurriculum(data)
}

export async function fetchCourseReviews(courseId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('course_id', courseId)
    .order('created_at', { ascending: false })
    .limit(20)
  if (error) throw error
  return data
}

/* ------------------------------------------------------------------ */
/* Enrollment & progress                                              */
/* ------------------------------------------------------------------ */

export async function fetchEnrollments(userId) {
  const { data, error } = await supabase
    .from('enrollments')
    .select(`*, course:courses(${COURSE_FIELDS})`)
    .eq('user_id', userId)
    .order('enrolled_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchEnrollment(userId, courseId) {
  const { data, error } = await supabase
    .from('enrollments')
    .select(`*, course:courses(${COURSE_FIELDS})`)
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchCompletedLessonIds(userId, courseId) {
  const { data: lessons, error: lessonsError } = await supabase
    .from('lessons')
    .select('id')
    .eq('course_id', courseId)
  if (lessonsError) throw lessonsError

  const lessonIds = (lessons || []).map((lesson) => lesson.id)
  if (!lessonIds.length) return []

  const { data, error } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .eq('is_completed', true)
    .in('lesson_id', lessonIds)
  if (error) throw error
  return (data || []).map((row) => row.lesson_id)
}

export async function setLessonCompleted({ userId, lessonId, courseId, completed }) {
  const { error } = await supabase.from('lesson_progress').upsert(
    {
      user_id: userId,
      lesson_id: lessonId,
      is_completed: completed,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,lesson_id' }
  )
  if (error) throw error

  const { data, error: progressError } = await supabase.rpc('recalculate_progress', {
    p_course_id: courseId,
  })
  if (progressError) throw progressError
  return data
}

export async function purchaseCourse({ courseId, method, amount }) {
  const { data, error } = await supabase.rpc('purchase_course', {
    p_course_id: courseId,
    p_payment_method: method,
    p_amount: amount,
  })
  if (error) throw error
  return data
}

/* ------------------------------------------------------------------ */
/* Learner profile                                                    */
/* ------------------------------------------------------------------ */

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function ensureProfile(user) {
  if (!user) return null
  const meta = user.user_metadata || {}
  const fullName =
    meta.full_name || meta.name || (user.email ? user.email.split('@')[0] : 'Learner')

  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: user.id,
        full_name: fullName,
        avatar_url: meta.avatar_url || meta.picture || null,
      },
      { onConflict: 'id', ignoreDuplicates: true }
    )
    .select()
    .maybeSingle()

  if (error) throw error
  return data || fetchProfile(user.id)
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchLearnerStats(userId) {
  const [enrollments, certificates, orders] = await Promise.all([
    supabase.from('enrollments').select('progress').eq('user_id', userId),
    supabase.from('certificates').select('id').eq('user_id', userId),
    supabase.from('orders').select('id').eq('user_id', userId),
  ])

  if (enrollments.error) throw enrollments.error
  if (certificates.error) throw certificates.error
  if (orders.error) throw orders.error

  const rows = enrollments.data || []
  return {
    enrolled: rows.length,
    completed: rows.filter((row) => row.progress >= 100).length,
    certificates: (certificates.data || []).length,
    orders: (orders.data || []).length,
  }
}

export async function fetchMyOrders(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `id, total_amount, payment_method, status, created_at,
       items:order_items(id, price, course:courses(id, title, slug, thumbnail_url, instructor:instructors(name)))`
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

/* ------------------------------------------------------------------ */
/* Cart & wishlist                                                    */
/* ------------------------------------------------------------------ */

export async function fetchCart(userId) {
  const { data, error } = await supabase
    .from('cart_items')
    .select(`id, created_at, course:courses(${COURSE_FIELDS})`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function addToCart(userId, courseId) {
  const { error } = await supabase
    .from('cart_items')
    .upsert({ user_id: userId, course_id: courseId }, { onConflict: 'user_id,course_id' })
  if (error) throw error
}

export async function removeFromCart(userId, courseId) {
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId)
    .eq('course_id', courseId)
  if (error) throw error
}

export async function fetchWishlist(userId) {
  const { data, error } = await supabase
    .from('wishlist')
    .select(`id, created_at, course:courses(${COURSE_FIELDS})`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function toggleWishlist(userId, courseId, shouldAdd) {
  if (shouldAdd) {
    const { error } = await supabase
      .from('wishlist')
      .upsert({ user_id: userId, course_id: courseId }, { onConflict: 'user_id,course_id' })
    if (error) throw error
    return
  }
  const { error } = await supabase
    .from('wishlist')
    .delete()
    .eq('user_id', userId)
    .eq('course_id', courseId)
  if (error) throw error
}

/* ------------------------------------------------------------------ */
/* Notifications                                                      */
/* ------------------------------------------------------------------ */

export async function fetchNotifications(userId) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

export async function markNotificationRead(id) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
  if (error) throw error
}

export async function markAllNotificationsRead(userId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false)
  if (error) throw error
}

export async function ensureWelcomeNotifications(userId) {
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
  if (error) throw error
  if (count > 0) return

  const { error: insertError } = await supabase.from('notifications').insert([
    {
      user_id: userId,
      title: 'Welcome to EduKita 🎓',
      message: 'Explore expert-led courses and start building skills that matter.',
      type: 'system',
      link: '/courses',
    },
    {
      user_id: userId,
      title: 'Special discount 50%',
      message: 'New courses are half price this week. Find your next skill today.',
      type: 'promo',
      link: '/courses',
    },
    {
      user_id: userId,
      title: 'Earn a certificate',
      message: 'Complete every lesson in a course to unlock your certificate.',
      type: 'system',
      link: '/my-classes',
    },
  ])
  if (insertError) throw insertError
}

/* ------------------------------------------------------------------ */
/* Certificates                                                       */
/* ------------------------------------------------------------------ */

export async function fetchCertificate(userId, courseId) {
  // Profiles reference auth.users rather than each other, so PostgREST cannot
  // infer a certificates -> profiles relationship. Fetch the name separately.
  const [certificateResult, profileResult] = await Promise.all([
    supabase
      .from('certificates')
      .select(
        `*, course:courses(id, title, slug, duration_minutes, instructor:instructors(name))`
      )
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .maybeSingle(),
    supabase.from('profiles').select('full_name').eq('id', userId).maybeSingle(),
  ])

  if (certificateResult.error) throw certificateResult.error
  if (profileResult.error) throw profileResult.error
  if (!certificateResult.data) return null

  return { ...certificateResult.data, profile: profileResult.data }
}

export async function fetchCertificates(userId) {
  const { data, error } = await supabase
    .from('certificates')
    .select(
      `*, course:courses(id, title, slug, thumbnail_url, instructor:instructors(name))`
    )
    .eq('user_id', userId)
    .order('issued_at', { ascending: false })
  if (error) throw error
  return data
}

export async function ensureCertificate(userId, courseId) {
  const { error } = await supabase
    .from('certificates')
    .upsert(
      { user_id: userId, course_id: courseId },
      { onConflict: 'user_id,course_id', ignoreDuplicates: true }
    )
  if (error) throw error
  return fetchCertificate(userId, courseId)
}

export async function verifyCertificate(certificateNo) {
  const { data, error } = await supabase.rpc('verify_certificate', {
    p_no: certificateNo,
  })
  if (error) throw error
  return data?.[0] || null
}

/* ------------------------------------------------------------------ */
/* Admin                                                              */
/* ------------------------------------------------------------------ */

export async function fetchAdminOverview() {
  const [courses, students, orders] = await Promise.all([
    supabase.from('courses').select('id, title, students_count, rating, thumbnail_url'),
    supabase.from('profiles').select('id, full_name, role', { count: 'exact' }),
    supabase
      .from('orders')
      .select(
        `id, user_id, total_amount, status, created_at,
         items:order_items(id, course:courses(title))`
      )
      .order('created_at', { ascending: false }),
  ])

  if (courses.error) throw courses.error
  if (students.error) throw students.error
  if (orders.error) throw orders.error

  // Orders reference auth.users, so join profiles in memory instead.
  const profilesById = new Map(
    (students.data || []).map((profile) => [profile.id, profile])
  )
  const orderRows = (orders.data || []).map((order) => ({
    ...order,
    profile: profilesById.get(order.user_id) || null,
  }))
  const paidOrders = orderRows.filter((order) => order.status === 'paid')
  const revenue = paidOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0)

  const revenueByDay = []
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date()
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() - i)
    const next = new Date(day)
    next.setDate(next.getDate() + 1)
    const total = paidOrders
      .filter((order) => {
        const created = new Date(order.created_at)
        return created >= day && created < next
      })
      .reduce((sum, order) => sum + (order.total_amount || 0), 0)
    revenueByDay.push({
      label: day.toLocaleDateString('en-US', { weekday: 'short' }),
      revenue: total,
    })
  }

  return {
    courseCount: courses.data?.length || 0,
    studentCount: students.count || 0,
    orderCount: orderRows.length,
    revenue,
    revenueByDay,
    recentOrders: orderRows.slice(0, 6),
    topCourses: [...(courses.data || [])]
      .sort((a, b) => (b.students_count || 0) - (a.students_count || 0))
      .slice(0, 5),
  }
}

export async function fetchAdminOrders() {
  const [ordersResult, profilesResult] = await Promise.all([
    supabase
      .from('orders')
      .select(
        `id, user_id, total_amount, payment_method, status, created_at,
         items:order_items(id, price, course:courses(id, title, thumbnail_url))`
      )
      .order('created_at', { ascending: false })
      .limit(200),
    supabase.from('profiles').select('id, full_name'),
  ])

  if (ordersResult.error) throw ordersResult.error
  if (profilesResult.error) throw profilesResult.error

  // Orders reference auth.users, so join profiles in memory instead.
  const profilesById = new Map(
    (profilesResult.data || []).map((profile) => [profile.id, profile])
  )
  return (ordersResult.data || []).map((order) => ({
    ...order,
    profile: profilesById.get(order.user_id) || null,
  }))
}

export async function updateOrderStatus(orderId, status) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId)
  if (error) throw error
}

export async function fetchAdminStudents() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url, role, created_at, enrollments(count)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map((profile) => ({
    ...profile,
    enrollmentCount: profile.enrollments?.[0]?.count || 0,
  }))
}

export async function updateProfileRole(id, role) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', id)
    .select('id, role')
    .single()
  if (error) throw error
  return data
}

export async function fetchAdminCourses() {
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_FIELDS)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchAdminCourse(id) {
  const { data, error } = await supabase
    .from('courses')
    .select(
      `${COURSE_FIELDS},
       sections(id, course_id, title, position,
         lessons(id, section_id, title, video_url, duration_seconds, position, is_free_preview)
       )`
    )
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return sortCurriculum(data)
}

export async function createCourse(payload) {
  const { data, error } = await supabase
    .from('courses')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCourse(id, payload) {
  const { data, error } = await supabase
    .from('courses')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCourse(id) {
  const { error } = await supabase.from('courses').delete().eq('id', id)
  if (error) throw error
}

export async function fetchInstructors() {
  const { data, error } = await supabase
    .from('instructors')
    .select('*')
    .order('name')
  if (error) throw error
  return data
}

export async function createInstructor(payload) {
  const { data, error } = await supabase
    .from('instructors')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function createCategory(payload) {
  const { data, error } = await supabase
    .from('categories')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCategory(id, payload) {
  const { data, error } = await supabase
    .from('categories')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCategory(id) {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw error
}

export async function createSection(courseId, title, position) {
  const { data, error } = await supabase
    .from('sections')
    .insert({ course_id: courseId, title, position })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateSection(id, payload) {
  const { data, error } = await supabase
    .from('sections')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteSection(id) {
  const { error } = await supabase.from('sections').delete().eq('id', id)
  if (error) throw error
}

export async function createLesson(payload) {
  const { data, error } = await supabase
    .from('lessons')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateLesson(id, payload) {
  const { data, error } = await supabase
    .from('lessons')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteLesson(id) {
  const { error } = await supabase.from('lessons').delete().eq('id', id)
  if (error) throw error
}
