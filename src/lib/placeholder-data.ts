
export const NAV_LINKS = [
    { href: '#about', label: 'About' },
    { href: '#services', label: 'Services' },
    { href: '#ministries', label: 'Ministries' },
    { href: '#events', label: 'Events' },
    { href: '#sermons', label: 'Sermons' },
    { href: '#topics', label: 'Topics' },
    { href: '#oracle-tv', label: 'Oracle TV' },
];

export const ABOUT_US = {
    title: 'A Family of Faith, Rooted in Nakuru',
    subtitle: 'Mountain of Deliverance Church Nakuru is more than just a church; it\'s a home. We are a community dedicated to sharing the transformative love of Jesus Christ and supporting one another in our spiritual journeys.',
    description: 'Led by the grace of God, our mission is to cultivate a space where people from all walks of life can have a life-changing encounter with God. We are committed to sound biblical teaching, heartfelt worship, and building authentic relationships that glorify Christ. Our doors are always open to welcome you into our family.',
    pastorName: 'Pastor Mark Keitany',
    pastorTitle: 'Lead Pastor'
};

export const SERVICE_TIMES = [
    { name: 'Sunday Face to Face', time: '5:00 AM - 6:30 AM' },
    { name: 'Sunday First Service', time: '6:30 AM - 9:30 AM' },
    { name: 'Sunday Membership Class', time: '9:30 AM - 10:30 AM' },
    { name: 'Sunday Second Service', time: '10:30 AM - 1:00 PM' },
    { name: 'Monday Empowerment & Holy Communion', time: '5:00 PM - 6:30 PM' },
    { name: 'Tuesday Deliverance Service', time: '9:00 AM - 1:00 PM' },
    { name: 'Wednesday Travail to Prevail Service', time: '10:00 PM - 4:00 AM' },
    { name: 'Show: The Morning Inspiration', time: 'Wednesday 6:00 AM - 7:00 AM' },
    { name: 'Show: I Am a Sign and Wonder', time: 'Thursday 7:00 PM - 9:00 PM' },
];

export const MINISTRIES = [
    {
        id: '1',
        title: 'MOD Kids',
        slug: 'mod-kids',
        description: 'In a fun, safe, and engaging environment, we teach children the foundational truths of the Bible and help them build a personal relationship with Jesus Christ.',
        imageId: 'ministry-kids',
        details: {
            introduction: "Welcome to MOD Kids, where faith comes to life! Our mission is to partner with parents to lead children into a growing relationship with Jesus Christ. We create a fun, safe, and engaging environment where kids can learn about God's love for them.",
            sections: [
                {
                    title: "Our Vision",
                    content: "Our vision is to see children develop a strong foundation of faith built on the truth of God's Word. We want to see them grow in wisdom, faith, and friendship, and understand what it means to be a follower of Jesus, even from a young age."
                },
                {
                    title: "What to Expect",
                    content: "Each Sunday, your child will experience age-appropriate lessons, dynamic worship, interactive games, and small group discussions. Our dedicated team of background-checked volunteers is passionate about making church a place your kids love to be."
                },
                {
                    title: "Age Groups",
                    content: "We have classes tailored for different age groups: Nursery (0-2 years), Preschool (3-5 years), and Elementary (6-11 years). Each group has a curriculum designed to effectively communicate biblical truths in a way they can understand."
                }
            ],
            contact: {
                name: "Sarah Johnson",
                title: "Children's Ministry Director",
                email: "kids@modchurch.org"
            }
        }
    },
    {
        id: '2',
        title: 'Ignite Youth',
        slug: 'ignite-youth',
        description: 'A dynamic community for teens to explore their faith, build strong friendships, and tackle life\'s challenges with biblical wisdom and support.',
        imageId: 'ministry-youth',
        details: {
            introduction: "Ignite Youth is the vibrant teen ministry at Mountain of Deliverance. We are a community of young people dedicated to pursuing God, building authentic friendships, and making a difference in our world. We tackle real-life issues with the truth of God's Word.",
            sections: [
                {
                    title: "Our Mission",
                    content: "Our mission is to ignite a passion for Jesus in the hearts of teenagers. We aim to equip them to stand firm in their faith, to be a light in their schools and communities, and to develop a personal relationship with God that lasts a lifetime."
                },
                {
                    title: "Youth Services",
                    content: "Join us for our weekly youth services filled with powerful worship, relevant teaching, and plenty of fun. It's a place where you can be yourself, ask tough questions, and grow in your faith alongside peers who share your journey."
                },
                {
                    title: "Events & Activities",
                    content: "Beyond our weekly services, we have exciting events throughout the year, including youth camps, mission trips, community service projects, and social hangouts. There's always something happening at Ignite Youth!"
                }
            ],
            contact: {
                name: "David Lee",
                title: "Youth Pastor",
                email: "youth@modchurch.org"
            }
        }
    },
    {
        id: '3',
        title: 'The Collective',
        slug: 'the-collective',
        description: 'Connecting young adults through vibrant community, deep worship, and meaningful service. A place to grow in faith and navigate adulthood together.',
        imageId: 'ministry-young-adults',
        details: {
            introduction: "The Collective is our ministry for young adults (ages 18-30). Whether you're in college, starting a career, or navigating what's next, The Collective is a place to connect with others, deepen your faith, and find your purpose.",
            sections: [
                {
                    title: "Our Purpose",
                    content: "We exist to build a community of young adults who are passionate about Jesus and committed to living out their faith in every area of life. We focus on deep worship, authentic relationships, and making a tangible impact through service."
                },
                {
                    title: "Gatherings",
                    content: "We meet regularly for worship nights, Bible studies, and social events. These gatherings are designed to foster community, encourage spiritual growth, and provide a space for honest conversations about faith and life."
                },
                {
                    title: "Get Involved",
                    content: "There are many ways to get involved, from joining a small group to serving on one of our ministry teams. We believe that life is better together and that everyone has a part to play in what God is doing."
                }
            ],
            contact: {
                name: "Emily Clark",
                title: "Young Adults Leader",
                email: "collective@modchurch.org"
            }
        }
    },
    {
        id: '4',
        title: 'City Reach',
        slug: 'city-reach',
        description: 'Our outreach ministry is dedicated to serving our local community in Nakuru and sharing God\'s love through practical acts of kindness and service.',
        imageId: 'ministry-outreach',
        details: {
            introduction: "City Reach is the hands and feet of our church in the community. We believe that faith is not just something we talk about, but something we live out. Our focus is on demonstrating the love of God through practical acts of service and kindness to our neighbors in Nakuru.",
            sections: [
                {
                    title: "Our Mission",
                    content: "Our mission is to identify and meet the tangible needs of our community, build relationships, and share the hope of the gospel. We partner with local organizations to maximize our impact and show our city that we care."
                },
                {
                    title: "Serving Opportunities",
                    content: "We have regular opportunities to serve, including food drives, community clean-up days, visiting hospitals and orphanages, and supporting local schools. There is a place for everyone to use their gifts to make a difference."
                },
                {
                    title: "How You Can Help",
                    content: "You can get involved by volunteering your time for one of our outreach events, donating resources, or praying for our teams and the people we serve. Together, we can be a powerful force for good in our city."
                }
            ],
            contact: {
                name: "James Mwangi",
                title: "Outreach Coordinator",
                email: "outreach@modchurch.org"
            }
        }
    }
];

export const LATEST_SERMONS = [
    {
        id: 'sermon1',
        title: 'SECRETS OF SUPERNATURAL ABUNDANCE',
        speaker: 'Pastor Mark Keitany',
        date: 'Oct 5, 2025',
        videoUrl: 'https://www.youtube.com/watch?v=tZvB-S4nHpQ'
    },
    {
        id: 'sermon2',
        title: 'WHAT IS IN YOUR FATHERS ALTAR',
        speaker: 'Pastor Mark Keitany',
        date: 'Sep 28, 2025',
        videoUrl: 'https://www.youtube.com/watch?v=HxWyakW4m3Y'
    },
    {
        id: 'sermon3',
        title: 'TRAVAIL TO PREVAIL',
        speaker: 'Pastor Mark Keitany',
        date: 'Oct 12, 2025',
        videoUrl: 'https://www.youtube.com/watch?v=5k5OYrDxdqo'
    }
];

export const TOPICS = [
    {
      id: '1',
      title: 'Anxiety',
      slug: 'anxiety',
      imageId: 'topic-anxiety',
    },
    {
      id: '2',
      title: 'Dating',
      slug: 'dating',
      imageId: 'topic-dating',
    },
    {
      id: '3',
      title: 'Depression',
      slug: 'depression',
      imageId: 'topic-depression',
    },
    {
      id: '4',
      title: 'Marriage',
      slug: 'marriage',
      imageId: 'topic-marriage',
    },
    {
      id: '5',
      title: 'Parenting',
      slug: 'parenting',
      imageId: 'topic-parenting',
    },
  ];

  export const TOPIC_CONTENT = {
    anxiety: {
      "title": "Finding Peace in a World of Anxiety",
      "introduction": "Anxiety is a common human experience, but it doesn't have to control your life. As Christians, we are called to cast our anxieties on God, who cares for us deeply. This guide offers a faith-based perspective on understanding and overcoming anxiety through biblical principles and practical steps.",
      "sections": [
        {
          "title": "Understanding Anxiety from a Biblical Perspective",
          "content": "Anxiety, at its core, is often rooted in fear and a focus on the 'what-ifs' of the future. The Bible acknowledges this struggle. In Matthew 6:25-34, Jesus repeatedly tells us not to worry about our lives. This isn't a dismissal of our struggles but an invitation to shift our focus from our circumstances to our sovereign and loving Father. Philippians 4:6-7 encourages us, 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.'"
        },
        {
          "title": "The Power of Prayer and Thanksgiving",
          "content": "Prayer is our direct line to God. When we feel overwhelmed by anxious thoughts, we can immediately turn to Him in prayer. It's not about having the perfect words but about being honest with our feelings. Thanksgiving is a powerful antidote to anxiety. By intentionally focusing on what we are grateful for, we shift our perspective from our problems to God's provision. It reminds us of His faithfulness in the past and builds our trust for the future."
        },
        {
          "title": "Renewing Your Mind",
          "content": "Anxiety often involves a battle in the mind. Romans 12:2 calls us to be 'transformed by the renewing of your mind.' This means actively replacing anxious and negative thought patterns with God's truth. We can do this by meditating on Scripture, speaking biblical affirmations, and choosing to dwell on what is true, noble, right, pure, lovely, and admirable (Philippians 4:8). It's a daily practice of surrendering our thoughts to Christ."
        }
      ],
      "suggestions": [
        {
          "title": "Start a Gratitude Journal",
          "content": "Each day, write down three to five things you are thankful for. This simple practice can help rewire your brain to focus on the positive and recognize God's blessings."
        },
        {
          "title": "Memorize Scripture",
          "content": "Choose a few Bible verses that speak to you about peace and God's sovereignty (like Isaiah 26:3 or 1 Peter 5:7). Repeat them to yourself when you feel anxiety rising."
        },
        {
          "title": "Practice Mindful Prayer",
          "content": "Find a quiet space and take a few deep breaths. Instead of just listing requests, spend time being still and listening for God's voice. Focus on His presence and love for you."
        }
      ]
    },
    dating: {
      "title": "Navigating Dating with Purpose and Faith",
      "introduction": "Dating in the modern world can be complex, but for Christians, it's an opportunity to honor God while seeking a life partner. This guide offers biblical principles and practical wisdom to help you navigate the dating journey in a way that is intentional, Christ-centered, and fulfilling.",
      "sections": [
        {
          "title": "The Purpose of Christian Dating",
          "content": "Christian dating is different from worldly dating because its ultimate purpose is to determine if two people should enter into a covenant of marriage. It's not just about recreation or temporary companionship. With this in mind, the focus shifts to evaluating character, spiritual compatibility, and a shared vision for a life that glorifies God. As 2 Corinthians 6:14 reminds us, we should not be 'unequally yoked with unbelievers,' emphasizing the importance of shared faith as the foundation of a relationship."
        },
        {
          "title": "Establishing Healthy Boundaries",
          "content": "Boundaries are crucial for protecting your heart, mind, and physical purity during the dating process. This includes emotional, spiritual, and physical boundaries. Emotional boundaries involve not giving away your heart too quickly. Spiritual boundaries include ensuring that your primary spiritual guidance comes from God, not the person you are dating. Physical boundaries are about honoring God with your bodies and saving sexual intimacy for marriage, as the Bible commands (1 Thessalonians 4:3-5). Clear communication about these boundaries is essential from the beginning."
        },
        {
          "title": "Seeking Wisdom and Community",
          "content": "You don't have to navigate dating alone. Proverbs 11:14 says, 'Where there is no guidance, a a people falls, but in an abundance of counselors there is safety.' Seek advice from trusted mentors, pastors, or older married couples who can offer an objective perspective. Involve your community by introducing the person you are dating to your friends and family. Their insights can be invaluable in seeing potential red flags or confirming that you are on a good path."
        }
      ],
      "suggestions": [
        {
          "title": "Date with Intention",
          "content": "Before you start dating someone, clarify your intentions for the relationship, both for yourself and with them. Are you both open to the possibility of marriage if the relationship progresses?"
        },
        {
          "title": "Pursue Friendship First",
          "content": "Build a solid foundation of friendship before moving into a romantic relationship. This allows you to get to know the person's character in various settings without the pressures of romantic expectations."
        },
        {
          "title": "Pray Together and Separately",
          "content": "Make prayer a central part of your dating relationship. Pray for each other, and pray together for God's guidance and wisdom for your relationship's future."
        }
      ]
    },
    depression: {
      "title": "Finding Hope in the Midst of Depression",
      "introduction": "Depression can feel like a heavy, dark cloud that robs you of joy and hope. If you are struggling, please know you are not alone, and it is not a sign of a weak faith. This guide offers a compassionate, faith-based perspective on navigating depression, finding support, and holding onto the hope we have in Christ.",
      "sections": [
        {
          "title": "Acknowledging the Pain",
          "content": "It's important to acknowledge that depression is a real and painful experience. Many faithful figures in the Bible, like Elijah and David, experienced periods of deep despair. In Psalm 42, the psalmist cries out, 'My soul is cast down within me.' God is not distant from our pain; He is near to the brokenhearted (Psalm 34:18). It is okay to not be okay and to bring your honest feelings of sadness, anger, or emptiness to God."
        },
        {
          "title": "The Role of Faith and Professional Help",
          "content": "Faith is a powerful anchor during depression, but it is not always the only tool needed. God provides wisdom through many avenues, including medical and mental health professionals. Seeking help from a doctor, therapist, or counselor is a sign of strength, not a lack of faith. It's about using the resources God has made available. Your faith community can provide spiritual and emotional support, while a professional can offer clinical tools and treatment to help you heal."
        },
        {
          "title": "Clinging to Hope and Truth",
          "content": "Depression often tells lies, making you feel worthless, alone, or that things will never get better. It is crucial to combat these lies with the truth of God's Word. You are a beloved child of God (1 John 3:1). He has a purpose for your life (Jeremiah 29:11). He will never leave you nor forsake you (Deuteronomy 31:6). Even when you can't feel it, hold onto these truths. Hope in Christ is not a feeling; it is a confident expectation in the faithfulness of God."
        }
      ],
      "suggestions": [
        {
          "title": "Talk to Someone You Trust",
          "content": "Don't suffer in silence. Reach out to a pastor, a trusted friend, or a family member. Sharing your burden can make it feel lighter."
        },
        {
          "title": "Seek Professional Guidance",
          "content": "If you are experiencing symptoms of depression, make an appointment with a doctor or a Christian counselor. There is no shame in seeking professional help."
        },
        {
          "title": "Engage in Small, Life-Giving Activities",
          "content": "When you're depressed, even small tasks can feel monumental. Try to do one small thing each day that brings you a bit of life, whether it's taking a short walk, listening to worship music, or reading a chapter of a book."
        }
      ]
    },
    marriage: {
      "title": "Building a Christ-Centered Marriage",
      "introduction": "Marriage, as designed by God, is a beautiful covenant that reflects Christ's relationship with the church. It is a journey of two imperfect people learning to love, serve, and grow together. This guide offers a faith-based framework for building a strong, lasting, and Christ-centered marriage.",
      "sections": [
        {
          "title": "The Foundation: A Three-Cord Strand",
          "content": "Ecclesiastes 4:12 states, 'Though one may be overpowered, two can defend themselves. A cord of three strands is not quickly broken.' In a Christian marriage, the three strands are the husband, the wife, and God. When God is woven into the fabric of your relationship, it becomes infinitely stronger. This means prioritizing a shared spiritual life through prayer, worship, and studying God's Word together. It's about individually and corporately submitting your lives and your marriage to His lordship."
        },
        {
          "title": "Love and Respect: The Biblical Roles",
          "content": "Ephesians 5 provides a powerful blueprint for marital harmony. Husbands are called to love their wives as Christ loved the church—a sacrificial, unconditional, and nurturing love. Wives are called to respect their husbands, recognizing and honoring their leadership in the home. These roles are not about hierarchy but about a mutual, complementary partnership where both spouses feel valued and cherished. It's a beautiful dance of selflessness and honor."
        },
        {
          "title": "Communication and Forgiveness",
          "content": "Healthy communication is the lifeblood of a strong marriage. This involves not only sharing your thoughts and feelings but also listening with empathy and understanding. Conflict is inevitable, but it can be handled in a healthy way. Forgiveness is equally essential. Because we are all imperfect, we will hurt each other. A Christ-centered marriage is marked by a willingness to extend grace and forgiveness, just as Christ has forgiven us (Colossians 3:13). Holding onto bitterness will poison a relationship."
        }
      ],
      "suggestions": [
        {
          "title": "Schedule Regular 'Couple Time'",
          "content": "Intentionally set aside time each week to connect without distractions. This could be a date night, a walk, or just 30 minutes of uninterrupted conversation."
        },
        {
          "title": "Pray For and With Each Other Daily",
          "content": "Make prayer a daily habit. Pray for your spouse's needs, and take time to pray together, inviting God into the details of your lives."
        },
        {
          "title": "Join a Small Group for Married Couples",
          "content": "Connect with other couples in your church. Sharing life with others who are in a similar life stage can provide encouragement, accountability, and support."
        }
      ]
    },
    parenting: {
      "title": "Parenting with Grace and Truth",
      "introduction": "Parenting is one of the most rewarding and challenging callings from God. It's a journey of shaping little hearts and minds to know and love Him. This guide offers a faith-based approach to parenting that balances grace and truth, helping you raise children in a nurturing, Christ-centered home.",
      "sections": [
        {
          "title": "The Goal of Christian Parenting",
          "content": "The primary goal of Christian parenting is not simply to raise well-behaved children, but to raise children who love God and others. Deuteronomy 6:6-7 instructs us to impress God's commandments on our children's hearts, talking about them throughout the day. This means integrating faith into the normal rhythms of family life. Our role is to be faithful in teaching and modeling a life of faith, while trusting God with the results in our children's hearts."
        },
        {
          "title": "Discipline with Love and Purpose",
          "content": "Biblical discipline is about training and instruction, not just punishment. It should always be done in love, with the goal of restoring the child and teaching them a better way. Proverbs 22:6 says, 'Start children off on the way they should go, and even when they are old they will not turn from it.' Effective discipline is consistent, age-appropriate, and paired with conversations about the heart issue behind the behavior. It should lead a child toward repentance and understanding, not just fear."
        },
        {
          "title": "Modeling Grace and Forgiveness",
          "content": "More is caught than taught. Our children are watching how we live. One of the most powerful things we can model is grace and forgiveness. This means admitting when we are wrong and asking for their forgiveness. It means extending grace to them when they make a mistake. Creating a home environment where it's safe to fail and where forgiveness is freely given teaches them about the heart of God and the gospel more than any lesson could."
        }
      ],
      "suggestions": [
        {
          "title": "Establish Family Devotions",
          "content": "Set aside a regular time, even if it's just 10-15 minutes, to read a Bible story and pray together as a family. This creates a lasting spiritual habit."
        },
        {
          "title": "Create 'Teachable Moments'",
          "content": "Use everyday situations—a conflict with a sibling, a beautiful sunset, a difficult decision—to talk about God's character and biblical principles."
        },
        {
          "title": "Be Quick to Apologize",
          "content": "When you lose your temper or make a mistake, be quick to apologize to your child. This models humility and the importance of seeking forgiveness."
        }
      ]
    }
  };
