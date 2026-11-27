-- ============================================================
--  EduKita — Sample content
--  Run AFTER migration.sql
-- ============================================================

-- ------------------------------------------------------------
-- Categories
-- ------------------------------------------------------------
insert into public.categories (id, name, slug, icon, color, sort_order) values
  ('11111111-1111-4111-8111-000000000001', 'Design',           'design',          'palette',    '#7c3aed', 1),
  ('11111111-1111-4111-8111-000000000002', 'Programming',      'programming',     'code',       '#2563eb', 2),
  ('11111111-1111-4111-8111-000000000003', 'Marketing',        'marketing',      'megaphone',  '#f97316', 3),
  ('11111111-1111-4111-8111-000000000004', 'Business',         'business',       'briefcase',  '#0d9488', 4),
  ('11111111-1111-4111-8111-000000000005', 'Academic',         'academic',       'graduation', '#4f46e5', 5),
  ('11111111-1111-4111-8111-000000000006', 'Self Development', 'self-development','sprout',     '#16a34a', 6),
  ('11111111-1111-4111-8111-000000000007', 'Photography',      'photography',    'camera',     '#db2777', 7),
  ('11111111-1111-4111-8111-000000000008', 'Music',            'music',          'music',      '#9333ea', 8),
  ('11111111-1111-4111-8111-000000000009', 'Language',         'language',       'languages',  '#0284c7', 9)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  icon = excluded.icon,
  color = excluded.color,
  sort_order = excluded.sort_order;

-- ------------------------------------------------------------
-- Instructors
-- ------------------------------------------------------------
insert into public.instructors (id, name, title, bio, avatar_url) values
  ('22222222-2222-4222-8222-000000000001', 'Sarah Wijaya', 'Senior Product Designer',
   'Sarah has designed products for fintech and education companies for 9 years. She loves turning messy problems into simple, delightful interfaces.',
   'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80'),
  ('22222222-2222-4222-8222-000000000002', 'Sarah Dewi', 'Growth Marketing Lead',
   'Sarah has scaled brands from zero to millions of users with content, SEO and performance marketing.',
   'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=80'),
  ('22222222-2222-4222-8222-000000000003', 'Budi Santoso', 'Full-stack Engineer',
   'Budi builds Laravel applications for startups and teaches over 30,000 students online.',
   'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80'),
  ('22222222-2222-4222-8222-000000000004', 'Rina Amelia', 'Visual Designer & Retoucher',
   'Rina is a digital artist specialising in photo manipulation, retouching and brand visuals.',
   'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80'),
  ('22222222-2222-4222-8222-000000000005', 'James Wilson', 'English Language Coach',
   'James has helped thousands of adult learners speak English confidently with practical, daily practice.',
   'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'),
  ('22222222-2222-4222-8222-000000000006', 'Maya Chen', 'Data Scientist',
   'Maya works on machine learning products and makes complex data topics approachable for beginners.',
   'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&q=80'),
  ('22222222-2222-4222-8222-000000000007', 'Andi Pratama', 'Business Analyst',
   'Andi turns spreadsheets into clear decisions for growing companies across Southeast Asia.',
   'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&h=200&q=80'),
  ('22222222-2222-4222-8222-000000000008', 'Lina Park', 'Mobile Photographer',
   'Lina shoots editorial and travel stories entirely on a phone. Her work has been featured in print and online.',
   'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&h=200&q=80')
on conflict (id) do update set
  name = excluded.name,
  title = excluded.title,
  bio = excluded.bio,
  avatar_url = excluded.avatar_url;

-- ------------------------------------------------------------
-- Courses
-- ------------------------------------------------------------
insert into public.courses (
  id, title, slug, subtitle, description, outcomes, requirements,
  thumbnail_url, preview_video_url, price, original_price, level, language,
  duration_minutes, lessons_count, rating, rating_count, students_count,
  category_id, instructor_id, is_published
) values
(
  '33333333-3333-4333-8333-000000000001',
  'UI/UX Design for Beginners',
  'ui-ux-design-for-beginners',
  'Design digital products people love — from research to polished interfaces.',
  'Start your journey into product design with a practical, project-based approach. You will learn how designers think, how to research real users, and how to turn ideas into wireframes, prototypes and beautiful interfaces. By the end of the course you will have a complete case study you can add to your portfolio.',
  array[
    'Master Figma from zero to confident',
    'Run user research and usability tests',
    'Build wireframes, prototypes and design systems',
    'Create a portfolio-ready case study'
  ],
  array[
    'No prior design experience needed',
    'A computer and internet connection',
    'A free Figma account'
  ],
  'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  50000, 75000, 'Beginner', 'English',
  720, 12, 4.8, 1240, 5320,
  '11111111-1111-4111-8111-000000000001',
  '22222222-2222-4222-8222-000000000001',
  true
),
(
  '33333333-3333-4333-8333-000000000002',
  'Digital Marketing Strategy 2026',
  'digital-marketing-strategy-2026',
  'Grow any brand with modern SEO, social media and paid media playbooks.',
  'Learn how successful brands attract, convert and retain customers in 2026. This course covers positioning, content strategy, SEO, social media, email and paid advertising — with templates and frameworks you can apply to your own business immediately.',
  array[
    'Build a complete marketing strategy from scratch',
    'Create content that ranks and converts',
    'Run profitable social and search campaigns',
    'Measure results with a simple analytics dashboard'
  ],
  array[
    'Basic computer skills',
    'No marketing experience required'
  ],
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  50000, 75000, 'Intermediate', 'English',
  540, 12, 4.7, 960, 4100,
  '11111111-1111-4111-8111-000000000003',
  '22222222-2222-4222-8222-000000000002',
  true
),
(
  '33333333-3333-4333-8333-000000000003',
  'Laravel 11 from Scratch',
  'laravel-11-from-scratch',
  'Build production-ready web applications with Laravel, Livewire and MySQL.',
  'Go from your first route to a deployed application. You will build a real project while learning routing, authentication, Eloquent relationships, validation, testing and deployment best practices.',
  array[
    'Build complete Laravel applications',
    'Understand MVC, Eloquent and Livewire',
    'Implement secure authentication and authorization',
    'Deploy a Laravel app to production'
  ],
  array[
    'Basic PHP knowledge',
    'Comfortable using a code editor',
    'A computer with PHP and Composer installed'
  ],
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  50000, 75000, 'Beginner', 'English',
  1080, 12, 4.9, 1420, 6800,
  '11111111-1111-4111-8111-000000000002',
  '22222222-2222-4222-8222-000000000003',
  true
),
(
  '33333333-3333-4333-8333-000000000004',
  'Adobe Photoshop Masterclass',
  'adobe-photoshop-masterclass',
  'From photo retouching to advanced composites — master Photoshop.',
  'A complete Photoshop journey for creators. Learn the tools, layers, masks, colour grading and compositing techniques professionals use every day, then apply them to real projects.',
  array[
    'Retouch portraits like a professional',
    'Create seamless composites and manipulations',
    'Master masks, blend modes and colour grading',
    'Prepare images for print and social media'
  ],
  array[
    'Adobe Photoshop (any recent version)',
    'No prior Photoshop experience needed'
  ],
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  50000, 75000, 'Intermediate', 'English',
  600, 12, 4.8, 860, 3200,
  '11111111-1111-4111-8111-000000000001',
  '22222222-2222-4222-8222-000000000004',
  true
),
(
  '33333333-3333-4333-8333-000000000005',
  'English for Beginners',
  'english-for-beginners',
  'Speak English with confidence through daily conversation practice.',
  'Build a strong English foundation with short, friendly lessons. Each section focuses on real-life situations — introducing yourself, travelling, shopping and workplace conversations — with speaking practice you can repeat every day.',
  array[
    'Hold a basic conversation in English',
    'Build a practical everyday vocabulary',
    'Understand and use essential grammar',
    'Speak with more confidence and clarity'
  ],
  array[
    'No previous English study required',
    'A notebook for practice'
  ],
  'https://images.unsplash.com/photo-1543109740-4bdb38fda756?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  50000, 75000, 'Beginner', 'English',
  480, 12, 4.7, 750, 2900,
  '11111111-1111-4111-8111-000000000009',
  '22222222-2222-4222-8222-000000000005',
  true
),
(
  '33333333-3333-4333-8333-000000000006',
  'Data Science with Python',
  'data-science-with-python',
  'Learn Python, pandas and machine learning with real datasets.',
  'A hands-on introduction to data science. You will clean and explore real datasets, build visualisations, train your first machine learning models and learn how to communicate insights clearly.',
  array[
    'Write Python for data analysis',
    'Clean and explore datasets with pandas',
    'Train and evaluate machine learning models',
    'Present insights with clear visualisations'
  ],
  array[
    'Basic computer skills',
    'No programming experience required'
  ],
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  50000, 75000, 'Intermediate', 'English',
  1200, 12, 4.9, 1100, 4500,
  '11111111-1111-4111-8111-000000000002',
  '22222222-2222-4222-8222-000000000006',
  true
),
(
  '33333333-3333-4333-8333-000000000007',
  'Business Analytics Fundamentals',
  'business-analytics-fundamentals',
  'Turn spreadsheets into decisions with practical business analytics.',
  'Learn how to ask the right questions, work with business data and present findings that drive decisions. Perfect for founders, operators and anyone who works with spreadsheets.',
  array[
    'Ask better questions with business data',
    'Build clean dashboards and reports',
    'Use simple forecasting techniques',
    'Communicate insights to stakeholders'
  ],
  array[
    'Comfortable using spreadsheets',
    'No coding required'
  ],
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  50000, 75000, 'Beginner', 'English',
  420, 12, 4.6, 640, 1800,
  '11111111-1111-4111-8111-000000000004',
  '22222222-2222-4222-8222-000000000007',
  true
),
(
  '33333333-3333-4333-8333-000000000008',
  'Mobile Photography',
  'mobile-photography',
  'Take stunning photos with the phone in your pocket.',
  'Discover how composition, light and simple editing can transform your phone photos. This course is packed with practical assignments you can shoot anywhere.',
  array[
    'Compose photos that tell a story',
    'Use natural light like a pro',
    'Edit consistently with mobile apps',
    'Build a small portfolio of your work'
  ],
  array[
    'A smartphone with a camera',
    'Any free mobile editing app'
  ],
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  50000, 75000, 'Beginner', 'English',
  300, 12, 4.8, 520, 2100,
  '11111111-1111-4111-8111-000000000007',
  '22222222-2222-4222-8222-000000000008',
  true
)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  outcomes = excluded.outcomes,
  requirements = excluded.requirements,
  thumbnail_url = excluded.thumbnail_url,
  preview_video_url = excluded.preview_video_url,
  price = excluded.price,
  original_price = excluded.original_price,
  level = excluded.level,
  language = excluded.language,
  duration_minutes = excluded.duration_minutes,
  rating = excluded.rating,
  rating_count = excluded.rating_count,
  students_count = excluded.students_count,
  category_id = excluded.category_id,
  instructor_id = excluded.instructor_id,
  is_published = excluded.is_published;

-- ------------------------------------------------------------
-- Curriculum: 3 sections × 4 lessons per course
-- ------------------------------------------------------------
do $$
declare
  seed jsonb := '[
    {"slug":"ui-ux-design-for-beginners",     "sections":["Introduction to UI/UX","Design Foundations","Hands-on Project"]},
    {"slug":"digital-marketing-strategy-2026", "sections":["Marketing Foundations","Growth Channels","Campaign Project"]},
    {"slug":"laravel-11-from-scratch",        "sections":["Getting Started with Laravel","Building Features","Deploying Your App"]},
    {"slug":"adobe-photoshop-masterclass",    "sections":["Photoshop Essentials","Retouching & Compositing","Creative Project"]},
    {"slug":"english-for-beginners",          "sections":["Everyday English","Grammar & Vocabulary","Speaking Practice"]},
    {"slug":"data-science-with-python",       "sections":["Python Foundations","Data Analysis","Machine Learning Basics"]},
    {"slug":"business-analytics-fundamentals","sections":["Analytics Foundations","Working with Data","Decision Making"]},
    {"slug":"mobile-photography",             "sections":["Phone Camera Basics","Composition & Light","Editing & Portfolio"]}
  ]';
  lesson_titles text[] := array[
    'Welcome & course overview',
    'Setting up your learning environment',
    'How to get the most from this course',
    'Your first practical exercise',
    'Core concepts, explained simply',
    'Guided walkthrough',
    'Practice with real-world examples',
    'Common mistakes to avoid',
    'Project brief & resources',
    'Build the project step by step',
    'Review, polish & next steps',
    'Final quiz & certificate'
  ];
  videos text[] := array[
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4'
  ];
  course_rec  jsonb;
  v_course    uuid;
  v_section   uuid;
  v_index     integer := 0;
  s           integer;
  l           integer;
begin
  for course_rec in select * from jsonb_array_elements(seed) loop
    select id into v_course from public.courses where slug = course_rec ->> 'slug';
    continue when v_course is null;

    -- Don't duplicate curriculum if it already exists
    if exists (select 1 from public.sections where course_id = v_course) then
      continue;
    end if;

    for s in 0..2 loop
      insert into public.sections (course_id, title, position)
      values (v_course, course_rec -> 'sections' ->> s, s)
      returning id into v_section;

      for l in 0..3 loop
        insert into public.lessons (
          course_id, section_id, title, video_url,
          duration_seconds, position, is_free_preview
        ) values (
          v_course,
          v_section,
          lesson_titles[s * 4 + l + 1],
          videos[(v_index % array_length(videos, 1)) + 1],
          420 + (v_index % 5) * 90,
          l,
          (s = 0 and l = 0)
        );
        v_index := v_index + 1;
      end loop;
    end loop;

    update public.courses
       set lessons_count = (select count(*) from public.lessons where course_id = v_course)
     where id = v_course;
  end loop;
end;
$$;
