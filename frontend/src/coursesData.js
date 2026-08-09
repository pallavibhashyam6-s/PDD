const coursesData = [
  {
    _id: 'course_ai_101',
    title: 'Introduction to Artificial Intelligence',
    description: 'Learn the fundamentals of AI, Neural Networks, and how modern language models process information.',
    difficulty: 'Beginner',
    sections: [
      {
        title: 'Neural Networks & Deep Learning',
        content: {
          standard: 'Neural Networks are computational models inspired by the human brain. They consist of layers of interconnected nodes called neurons. Each connection has an associated weight and bias. During training, backpropagation uses gradient descent to adjust these weights to minimize errors. Activation functions like ReLU or Sigmoid introduce non-linearity, enabling the network to learn complex patterns and represent non-linear relationships in data.',
          simplified: '🧠 A Neural Network is like a team of decision-makers. Information goes in, each person scales its importance (weights) and adds a default bias, then decides whether to pass it on (activation function). If they make a mistake, they communicate backwards (backpropagation) to improve their guessing next time.',
          visualUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is the primary role of backpropagation in training a Neural Network?',
          options: [
            'To initialize random weights at the start',
            'To calculate and apply weight adjustments to minimize output errors',
            'To display the final classification accuracy to the user',
            'To execute non-linear mathematical transformations'
          ],
          answerIndex: 1,
          hint: '💡 Backpropagation means working backwards from the output error to fine-tune the connection weights.'
        }
      },
      {
        title: 'Attention Mechanisms & Transformers',
        content: {
          standard: 'The attention mechanism allows neural networks to focus on specific parts of the input sequence. In transformers, self-attention calculates a dynamic score matching queries, keys, and values. This enables parallel processing of text and captures long-range dependencies, resolving the sequence-length limitations of older RNN and LSTM architectures. This architecture is the backbone of modern LLMs.',
          simplified: '🔍 Attention allows the computer to look at all words in a sentence at once and dynamically highlight the most important ones. For example, in "The bank of the river", attention highlights "river" to understand that "bank" means land, not a financial institution.',
          visualUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Why did the Self-Attention mechanism replace RNNs for processing long text sequences?',
          options: [
            'It operates much slower and is safer to monitor',
            'It processes words one by one and remembers the start',
            'It processes all words in parallel and models dependencies regardless of distance',
            'It requires no training weights or datasets'
          ],
          answerIndex: 2,
          hint: '💡 Parallel processing and referencing distant words immediately makes attention networks much more scalable than step-by-step loops.'
        }
      },
      {
        title: 'Supervised vs. Unsupervised Learning',
        content: {
          standard: 'Supervised learning trains models on labeled datasets with defined input-output pairs to perform regression or classification. Unsupervised learning analyzes unlabeled data to uncover hidden structures, associations, or clusters without explicit user guidance.',
          simplified: '🏷️ Supervised learning is like learning with a teacher grading labeled flashcards. Unsupervised learning is like sorting a giant box of mixed shapes into groups based on their similarities without any instruction labels.',
          visualUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Which of the following is an example of Unsupervised Learning?',
          options: [
            'Predicting house prices based on size and location parameters',
            'Grouping retail customers into clusters based on purchasing habits',
            'Classifying emails as spam or inbox based on keywords',
            'Identifying handwritten digits from labeled templates'
          ],
          answerIndex: 1,
          hint: '💡 Look for the task that groups items based on patterns without preset classification tags.'
        }
      }
    ]
  },
  {
    _id: 'course_cog_202',
    title: 'Cognitive Science & Emotion Dynamics',
    description: 'Explore the link between affective states, brain chemistry, attention spans, and learning efficiency.',
    difficulty: 'Intermediate',
    sections: [
      {
        title: 'Affective States in Learning',
        content: {
          standard: 'Affective computing studies systems that recognize and interpret human emotion. In education, emotional states like confusion, boredom, and fatigue directly affect cognitive load and memory consolidation. Mild confusion can trigger active problem-solving, whereas prolonged confusion causes cognitive blockages and boredom, leading to disengagement and memory dropouts.',
          simplified: '🎭 Emotions affect how we learn! If you are interested, your brain unlocks memory receptors. If you get too confused or bored, your brain enters a "cognitive lock" where reading the same sentence multiple times does not register anymore. Breaking this loop is crucial.',
          visualUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'How does prolonged boredom or fatigue affect a student\'s cognitive capacity?',
          options: [
            'It increases the rate of memory retention',
            'It blocks memory consolidation and increases cognitive load, leading to disengagement',
            'It has zero impact on learning speed',
            'It improves math performance'
          ],
          answerIndex: 1,
          hint: '💡 When you are fatigued or bored, your brain rejects incoming details, causing your attention span to decline.'
        }
      },
      {
        title: 'Neurotransmitters & Motivation',
        content: {
          standard: 'Dopamine acts as a primary neurotransmitter regulating motivation, reward-seeking behavior, and memory reinforcement. Positive learning loops generate minor dopamine releases that strengthen synaptic connections (Long-Term Potentiation), while a lack of immediate reward or engagement decreases alertness and motivation.',
          simplified: '⚡ Dopamine is the brain\'s reward chemical. When you understand a topic or solve a problem, a splash of dopamine locks that memory in. If studying is boring or flat, dopamine levels drop, making it physically harder to focus.',
          visualUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Which neurotransmitter is most responsible for reinforcing habits and motivating focus via reward circuits?',
          options: [
            'Melatonin',
            'Adrenaline',
            'Dopamine',
            'Cortisol'
          ],
          answerIndex: 2,
          hint: '💡 It is the chemical released during moments of satisfaction, victory, and reward verification.'
        }
      },
      {
        title: 'Cognitive Load Theory',
        content: {
          standard: 'Cognitive Load Theory identifies working memory limits as containing three loads: intrinsic (inherent difficulty of topic), extraneous (how information is presented), and germane (processing and creating mental schemas). Optimizing learning platforms requires reducing extraneous load to free up working memory.',
          simplified: '📦 Your brain has a small container for active thinking called working memory. If slides are crowded or noisy (extraneous load), the container overflows, leaving no room to process the actual lesson details.',
          visualUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'According to Cognitive Load Theory, how does extraneous load affect learning?',
          options: [
            'It speeds up database updates',
            'It is the effort dedicated to processing schemas',
            'It consumes working memory capacity without assisting learning goals',
            'It represents the natural, unchangeable difficulty of a topic'
          ],
          answerIndex: 2,
          hint: '💡 Think of extraneous load as noise or distractions that fill up your mental buffer without helping you learn.'
        }
      }
    ]
  },
  {
    _id: 'course_hab_303',
    title: 'Effective Study Habits & Concentration',
    description: 'Master active retrieval, block learning schedules, and techniques to maintain focus.',
    difficulty: 'Beginner',
    sections: [
      {
        title: 'Pomodoro Technique & Concentration Spans',
        content: {
          standard: 'The Pomodoro Technique is a time management method developed by Francesco Cirillo. It uses a kitchen timer to break work down into intervals, traditionally 25 minutes in length, separated by short 5-minute breaks. These intervals are named pomodoros. This method is based on the idea that frequent breaks can improve mental agility and focus by preventing fatigue and cognitive degradation.',
          simplified: '⏱️ The Pomodoro method breaks study time into chunks: work hard for 25 minutes, then take a short 5-minute break. These brief breaks help reset your mental energy, allowing you to stay focused for longer periods without feeling overwhelmed.',
          visualUrl: 'https://images.unsplash.com/photo-1584697964400-2af6a2f6204c?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is the primary cognitive benefit of the frequent short breaks in the Pomodoro Technique?',
          options: [
            'They allow you to study completely unrelated subjects simultaneously',
            'They prevent mental fatigue and sustain cognitive focus during long sessions',
            'They speed up reading comprehension directly',
            'They replace the need for nighttime sleep cycles'
          ],
          answerIndex: 1,
          hint: '💡 Frequent breaks stop your brain from reaching a state of high fatigue.'
        }
      },
      {
        title: 'Active Recall vs. Passive Reading',
        content: {
          standard: 'Active recall involves testing your memory during the learning process by forcing your brain to retrieve information. In contrast, passive reading consists of simply reviewing or re-reading notes. Research shows that active retrieval strengthens neural pathways and significantly increases long-term retention compared to passive absorption.',
          simplified: '🧠 Active Recall means testing yourself rather than just re-reading notes. By forcing your brain to search for the answer, you build stronger memory connections. Re-reading text passively feels easier but does not lock the information in your memory.',
          visualUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Why is Active Recall more effective than re-reading notes?',
          options: [
            'It requires less time and effort',
            'It forces the brain to actively retrieve information, reinforcing neural pathways',
            'It removes the need to understand the subject details',
            'It relies entirely on photographic memory techniques'
          ],
          answerIndex: 1,
          hint: '💡 Retrieval practice tells your brain that the information is important, making it easier to access in the future.'
        }
      },
      {
        title: 'Spaced Repetition Systems',
        content: {
          standard: 'Spaced Repetition leverages the psychological spacing effect, reviewing information at increasing intervals (e.g., 1 day, 3 days, 7 days, 14 days). This timing interrupts the Ebbinhaus forgetting curve, forcing recall right as memory decay begins, maximizing long-term memory storage efficiency.',
          simplified: '🗓️ Instead of cramming for 5 hours in one night, spaced repetition has you study for 30 minutes at increasing intervals. By reviewing right as you are about to forget, you tell your brain: "Keep this info permanently!"',
          visualUrl: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'How does Spaced Repetition interact with the Ebbinghaus forgetting curve?',
          options: [
            'It accelerates forgetting to clear memory space',
            'It completely flattens the curve after a single review',
            'It triggers review prompts precisely when retention begins to drop, resetting the decay process',
            'It replaces memory structures with muscle reflexes'
          ],
          answerIndex: 2,
          hint: '💡 The curve shows memories fade over time. Spaced repetition interrupts this fade right before the memory is gone.'
        }
      }
    ]
  },
  {
    _id: 'course_waves_404',
    title: 'Human Focus & Brain Wave Activity',
    description: 'Understand how Beta, Alpha, and Theta brain waves influence study states and absorption levels.',
    difficulty: 'Advanced',
    sections: [
      {
        title: 'EEG & Study Waves',
        content: {
          standard: 'Brain waves are synchronized electrical impulses from groups of neurons communicating with each other. Different frequencies represent different states: Beta waves (12-38 Hz) occur during active analytical thinking and high attention; Alpha waves (8-12 Hz) are present during relaxed focus, flow state, and creative visualization; and Theta waves (4-8 Hz) denote deep relaxation or drowsiness.',
          simplified: '⚡ Your brain generates electrical signals called brain waves. Beta waves appear when you are actively solving hard problems. Alpha waves represent a calm "flow state" where learning feels natural. Theta waves appear when you get sleepy or drift off.',
          visualUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Which brain wave frequency is most associated with alert, active focus, and problem-solving?',
          options: [
            'Theta waves (4-8 Hz)',
            'Alpha waves (8-12 Hz)',
            'Beta waves (12-38 Hz)',
            'Delta waves (0.5-4 Hz)'
          ],
          answerIndex: 2,
          hint: '💡 Beta waves are the fastest of the three and occur when you are highly alert and mentally active.'
        }
      },
      {
        title: 'Entering the Flow State',
        content: {
          standard: 'Flow state, popularized by Mihaly Csikszentmihalyi, is an optimal state of consciousness where you feel and perform your best. In flow, deep concentration blocks out distractions, self-consciousness vanishes, and time perception shifts. This state occurs when the challenge level of a task matches the skill level of the individual.',
          simplified: '🌊 Flow is when you get so absorbed in studying that everything else disappears, and hours pass by in what feels like minutes. It happens when a task is not too easy (which causes boredom) and not too hard (which causes anxiety).',
          visualUrl: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Under what task condition is a student most likely to enter a Flow State?',
          options: [
            'When the task challenge is extremely low compared to the student\'s high skill level',
            'When the task is so hard it causes panic attacks',
            'When the difficulty of the task balances with the skill level of the student',
            'When the student performs multiple tasks simultaneously'
          ],
          answerIndex: 2,
          hint: '💡 Balance is key: too easy leads to boredom; too hard leads to anxiety. Flow sits in the sweet spot in between.'
        }
      },
      {
        title: 'Sleep Deprivation & Focus Degradation',
        content: {
          standard: 'Sleep deprivation impairs the prefrontal cortex, reducing attention spans, working memory efficiency, and decision-making accuracy. During slow-wave sleep, the glymphatic system clears metabolic waste from brain cells, facilitating memory consolidation.',
          simplified: '😴 Skipping sleep blocks your brain from self-cleaning and building memories. Without sleep, your prefrontal cortex lacks energy, causing you to experience micro-sleeps and attention lapses while reading.',
          visualUrl: 'https://images.unsplash.com/photo-1511295742364-92767fa62d9f?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is a major cognitive consequence of sleep deprivation on learning?',
          options: [
            'Increased ability to enter flow states quickly',
            'Decreased prefrontal cortex activity, causing short attention spans and weak recall',
            'Faster data sorting speeds',
            'Immediate creation of visual memory schemas'
          ],
          answerIndex: 1,
          hint: '💡 Sleep is when your brain cleans itself. Without it, your frontal lobes struggle to keep your focus locked.'
        }
      }
    ]
  },
  {
    _id: 'course_hci_505',
    title: 'HCI & Attention Design',
    description: 'Learn how interface design layouts, typography, and page hierarchies control student focus.',
    difficulty: 'Intermediate',
    sections: [
      {
        title: 'F-Shaped Web Reading Patterns',
        content: {
          standard: 'Eye-tracking studies show that web users read content in an F-shaped pattern: two horizontal sweeps followed by a vertical drop. Designing educational resources requires placing critical keywords, headings, and visual items along the left edge and top headers to capture attention before the reader skims past.',
          simplified: '👁️ When reading websites, we scan like the letter F: we read the top line, then drop down and read a shorter line, then skim straight down the left side. If you place important words in the bottom right corner, most students will never see them.',
          visualUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'How should key summary terms be positioned according to the F-shaped reading pattern?',
          options: [
            'Centered at the very bottom margin',
            'Spread randomly across paragraphs',
            'Placed near the top rows and along the left-hand column margins',
            'Confined to footnotes and citations'
          ],
          answerIndex: 2,
          hint: '💡 Think of how a reader scans: top rows first, then down the left edge. Place vital details in those pathways.'
        }
      },
      {
        title: 'Gamification & User Engagement',
        content: {
          standard: 'Gamification applies game design elements (points, badges, leaderboards, immediate feedback) in non-game contexts. This triggers the brain\'s reward systems, enhancing intrinsic motivation and student retention. However, poorly designed gamification can cause dependency on external rewards instead of genuine interest.',
          simplified: '🎮 Gamification turns learning into a game. Earning points, unlocking badges, and hitting streaks keeps you motivated. It makes studying feel like leveling up a character, boosting engagement through small reward milestones.',
          visualUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is a potential drawback of over-relying on extrinsic gamified elements like points or badges?',
          options: [
            'Students memorize information too quickly',
            'It can reduce intrinsic motivation, making students care more about rewards than learning',
            'It requires high graphic processing units',
            'It changes cognitive schemas to motor patterns'
          ],
          answerIndex: 1,
          hint: '💡 Extrinsic rewards are nice, but if they replace intrinsic interest, the user stops studying once the badges stop.'
        }
      },
      {
        title: 'Accessibility & Contrast Ratios',
        content: {
          standard: 'Web accessibility (WCAG) guarantees that learning materials are usable by everyone. Text elements must maintain a contrast ratio of at least 4.5:1 against their background to ensure readability for users with visual impairments. High accessibility reduces visual fatigue and cognitive processing barriers for all learners.',
          simplified: '👓 Accessibility means styling pages so everyone can read them. Dark gray text on a black background is hard to read and causes eye strain. High-contrast colors make text stand out, reducing effort and cognitive fatigue.',
          visualUrl: 'https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is the minimum WCAG AA contrast ratio standard for normal readable body text?',
          options: [
            '1.5:1',
            '4.5:1',
            '10:1',
            '100:1'
          ],
          answerIndex: 1,
          hint: '💡 This ratio ensures that even in low light or for readers with visual strain, the text remains clearly separate from the background.'
        }
      }
    ]
  },
  {
    _id: 'course_data_606',
    title: 'Foundations of Data Science',
    description: 'Dive into analytical pipelines, preprocessing, visualization, and core statistical models.',
    difficulty: 'Intermediate',
    sections: [
      {
        title: 'Data Cleaning & Outlier Management',
        content: {
          standard: 'Data cleaning is the initial step in the data science pipeline. It involves identifying and resolving missing records, correcting formatting errors, and managing outliers. Outliers are observations that lie far away from other data points. They can distort statistical models and must be addressed using techniques like clipping, transformation, or dropping.',
          simplified: '🧹 Data cleaning is like washing vegetables before cooking. If your dataset has missing entries or weird outliers (like a student age logged as 999), your algorithms will make bad predictions. Fixing these errors ensures clean results.',
          visualUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Why is it important to manage outliers before training a machine learning model?',
          options: [
            'Outliers speed up model training time',
            'Outliers can heavily bias statistical calculations and distort model predictions',
            'Outliers automatically clean missing values',
            'Outliers make charts look colorful'
          ],
          answerIndex: 1,
          hint: '💡 A single massive outlier can drag a calculation like the "mean" far away from where most of the data points sit.'
        }
      },
      {
        title: 'Exploratory Data Analysis (EDA)',
        content: {
          standard: 'Exploratory Data Analysis (EDA) uses summary statistics and visualization tools to understand a dataset\'s structure, distribution, and variable correlations. Common EDA tools include histograms, scatter plots, correlation matrices, and box plots, which guide selection of modeling strategies.',
          simplified: '📊 EDA is like exploring a new city with a map before choosing a hotel. You plot the data on charts and look at averages to see how things correlate. This tells you which algorithms are best to use later.',
          visualUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Which visualization is best suited for showing the correlation between two continuous variables?',
          options: [
            'A pie chart',
            'A histogram',
            'A scatter plot',
            'A bar graph'
          ],
          answerIndex: 2,
          hint: '💡 To see how one value moves in relation to another, plotting them as dots on an X-Y axis shows the pattern clearly.'
        }
      },
      {
        title: 'Hypothesis Testing & p-Values',
        content: {
          standard: 'Hypothesis testing evaluates the validity of a claim about a population parameter based on sample data. The p-value measures the probability of obtaining results at least as extreme as the observed data, assuming the null hypothesis is true. A p-value below a significance threshold (typically 0.05) leads to rejecting the null hypothesis.',
          simplified: '🧪 Hypothesis testing is like a court trial for data. You start assuming nothing changed (null hypothesis). If the p-value is tiny (under 5%), the evidence is so strong that you reject that assumption and prove your new theory is correct.',
          visualUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What does a p-value of 0.02 generally indicate in hypothesis testing?',
          options: [
            'There is a 2% chance the alternative hypothesis is true',
            'The experiment has a 2% error rate in data entries',
            'There is sufficient evidence to reject the null hypothesis at the 5% significance level',
            'The data is completely random and invalid'
          ],
          answerIndex: 2,
          hint: '💡 A p-value of 0.02 is less than 0.05, meaning the result is statistically significant and unlikely to happen by random chance.'
        }
      }
    ]
  },
  {
    _id: 'course_web_707',
    title: 'Modern Web Architecture',
    description: 'Learn modern structures: APIs, SPAs, SSR, rendering cycles, and state management.',
    difficulty: 'Intermediate',
    sections: [
      {
        title: 'Client-Server Model & RESTful APIs',
        content: {
          standard: 'The Client-Server model distributes tasks between service providers (servers) and service requesters (clients). REST (Representational State Transfer) is an architectural style for designing APIs. It uses standard HTTP methods like GET, POST, PUT, and DELETE to perform operations on resources, maintaining stateless communication.',
          simplified: '🔌 The client-server model is like a restaurant. The client (diner) places an order (HTTP request) from the menu (API). The server (kitchen) prepares the food and brings it back (HTTP response). The kitchen doesn\'t need to know who you are between orders.',
          visualUrl: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Which HTTP method is designed to update an existing resource with new payload details?',
          options: [
            'GET',
            'POST',
            'PUT',
            'DELETE'
          ],
          answerIndex: 2,
          hint: '💡 Think of the standard CRUD mapping: Create = POST, Read = GET, Update = PUT, Delete = DELETE.'
        }
      },
      {
        title: 'SPA vs. SSR Rendering Models',
        content: {
          standard: 'Single Page Applications (SPAs) load a single HTML shell and update page contents dynamically in the client browser using JavaScript. Server-Side Rendering (SSR) generates full HTML files on the server for each request, delivering pre-rendered pages to the browser. SSR improves initial load speed and SEO indexability, while SPAs offer smoother transitions once loaded.',
          simplified: '🌐 An SPA is like a food truck where you get a plate once, and they add food as you ask. SSR is like a sit-down dinner where they bring a pre-made plate from the kitchen for every course. SSR loads first pages faster, but SPAs feel smoother to click around.',
          visualUrl: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is a primary advantage of Server-Side Rendering (SSR) over Client-Side SPAs?',
          options: [
            'Larger bundle sizes downloaded to the browser',
            'Better search engine optimization (SEO) and faster initial page paint',
            'Zero server hosting costs',
            'Exclusion of all JavaScript from the client'
          ],
          answerIndex: 1,
          hint: '💡 Search engine bots read fully pre-rendered HTML pages much better than pages that need client-side JavaScript to render text.'
        }
      },
      {
        title: 'State Management & Client Caching',
        content: {
          standard: 'State management synchronizes data across different components in an application. Client-side caching stores API responses locally in variables, LocalStorage, or service workers to prevent redundant server calls, reducing server loads and latency.',
          simplified: '💾 State management is like a shared notepad that all workers can see. Caching is like printing a page and putting it in your pocket. Instead of walking back to the file room (server query) every time, you check your pocket first.',
          visualUrl: 'https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is the main goal of client-side caching of API responses?',
          options: [
            'To encrypt user passwords securely',
            'To decrease response latency and avoid making redundant HTTP network requests',
            'To automatically format JSON payloads to XML',
            'To test database schemas'
          ],
          answerIndex: 1,
          hint: '💡 Checking local cache memory is thousands of times faster than making a roundtrip network call over the internet.'
        }
      }
    ]
  },
  {
    _id: 'course_sec_808',
    title: 'Introduction to Cybersecurity',
    description: 'Understand cryptography, social engineering vulnerabilities, and network security protocols.',
    difficulty: 'Beginner',
    sections: [
      {
        title: 'Symmetric vs. Asymmetric Encryption',
        content: {
          standard: 'Encryption scrambles plain text into unreadable cipher text. Symmetric encryption uses a single shared secret key to both encrypt and decrypt data. Asymmetric encryption uses a mathematically linked key pair: a public key for encryption and a private key for decryption. Asymmetric encryption solves the key-distribution problem but is computationally slower.',
          simplified: '🔐 Symmetric encryption is like a lock box where both parties have the same key. Asymmetric encryption is like a mailbox: anyone can drop a letter in through the public slot, but only the owner has the private key to open it and read the contents.',
          visualUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'In asymmetric cryptography, which key is used by the sender to encrypt a message intended for a specific receiver?',
          options: [
            'The sender\'s private key',
            'The receiver\'s public key',
            'The sender\'s public key',
            'The receiver\'s private key'
          ],
          answerIndex: 1,
          hint: '💡 To send a secure message, encrypt it with the receiver\'s public mailbox lock so only they can open it with their private key.'
        }
      },
      {
        title: 'Social Engineering & Phishing Vector',
        content: {
          standard: 'Social engineering manipulates human psychology to bypass technical security controls. Phishing is a common attack vector that uses deceptive emails, mimicking trusted entities, to trick users into revealing sensitive credentials, clicking malicious links, or downloading malware.',
          simplified: '🎣 Phishing is like a fake bank email warning you that your account is locked and asking you to log in. The page looks real, but when you type your password, you are sending it directly to a thief instead of the bank.',
          visualUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'Which of the following is a primary characteristic of a phishing attack?',
          options: [
            'Brute-forcing network passwords directly',
            'Deceiving users into revealing credentials by mimicking a trusted organization',
            'Intercepting Wi-Fi packets at routers',
            'Cracking database hashes offline'
          ],
          answerIndex: 1,
          hint: '💡 Phishing relies on tricking people, not cracking software or databases.'
        }
      },
      {
        title: 'Firewalls & Network Segmentation',
        content: {
          standard: 'A firewall monitors and filters incoming and outgoing network traffic based on predefined security rules. Network segmentation divides a network into smaller, isolated subnetworks. This limits lateral movement, preventing an attacker who breaches one zone from accessing other parts of the network.',
          simplified: '🛡️ A firewall is like a security guard checking IDs at the door. Network segmentation is like building secure walls and locked doors inside the building. If a thief sneaks through the main lobby, they are still blocked from accessing the vault.',
          visualUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What security benefit does network segmentation provide?',
          options: [
            'It increases the internet connection speed',
            'It isolates subnetworks to prevent an attacker from moving laterally throughout the system',
            'It replaces the need for user login systems',
            'It encrypts hard drives automatically'
          ],
          answerIndex: 1,
          hint: '💡 Dividing the network prevents a single breach from compromising the entire system.'
        }
      }
    ]
  },
  {
    _id: 'course_psych_909',
    title: 'Psychology of Digital Learning',
    description: 'Learn pedagogical frameworks: operant conditioning, self-regulation, and collaborative methods.',
    difficulty: 'Intermediate',
    sections: [
      {
        title: 'Operant Conditioning & Reward Loops',
        content: {
          standard: 'B.F. Skinner\'s theory of operant conditioning states that behavior is shaped by its consequences. Educational technologies use positive reinforcement (achievements, progress bars, praise) to encourage positive study habits. However, variable reward schedules must be designed carefully to avoid addictive dependencies.',
          simplified: '🔔 Operant conditioning is learning through rewards and penalties. When you get a gold star or badge after completing a module, your brain feels good and wants to do it again. EdTech uses these positive feedback loops to build study habits.',
          visualUrl: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'In digital learning, what is a common example of positive reinforcement?',
          options: [
            'Locking the app access for 24 hours',
            'Giving a digital badge and showing a progress bar completion animation',
            'Increasing the difficulty of quizzes suddenly',
            'Removing text contents from sections'
          ],
          answerIndex: 1,
          hint: '💡 Positive reinforcement adds a rewarding stimulus to encourage repeating the behavior.'
        }
      },
      {
        title: 'Self-Regulated Learning (SRL)',
        content: {
          standard: 'Self-Regulated Learning (SRL) is the process where students proactively direct, monitor, and assess their own learning. SRL consists of three cyclical phases: forethought (setting goals and planning), performance (monitoring attention and focus), and self-reflection (evaluating outcomes and adjusting strategies).',
          simplified: '🧭 Self-Regulated Learning means being your own coach. Before studying, you plan what to cover. While studying, you monitor your focus. After studying, you review what went well and adjust your plan for next time.',
          visualUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What are the three cyclical phases of Self-Regulated Learning?',
          options: [
            'Input, Processing, Output',
            'Forethought, Performance, and Self-Reflection',
            'Sensing, Logging, Archiving',
            'Memorizing, Copying, Testing'
          ],
          answerIndex: 1,
          hint: '💡 Think of the cycle: Plan (before), Track (during), Review (after).'
        }
      },
      {
        title: 'Collaborative Online Learning',
        content: {
          standard: 'Social constructivism states that learning is collaborative, occurring through social interaction. Collaborative digital learning platforms facilitate this through peer reviews, shared whiteboards, and discussion boards. Working in groups triggers deeper explanation processes, helping students build stronger understanding compared to studying alone.',
          simplified: '💬 Learning is social! Explaining a difficult concept to a classmate is one of the best ways to test and improve your own understanding. Collaborative tools let students discuss and solve problems together.',
          visualUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'According to social constructivism, how does collaborative learning improve understanding?',
          options: [
            'It makes the database load faster',
            'It allows one student to do all the work',
            'It forces students to explain and refine their mental concepts through social interaction',
            'It replaces the need for study quizzes'
          ],
          answerIndex: 2,
          hint: '💡 Explaining concepts to others forces you to organize your thoughts and identify gaps in your own knowledge.'
        }
      }
    ]
  },
  {
    _id: 'course_env_1010',
    title: 'Productive Workspaces & Focus Design',
    description: 'Learn physical ergonomics, light temperatures, circadian rhythms, and focus habits.',
    difficulty: 'Beginner',
    sections: [
      {
        title: 'Ergonomics & Physical Study Setups',
        content: {
          standard: 'Ergonomics adapts study spaces to fit the human body, reducing physical strain and fatigue. Key guidelines include placing the screen at eye level to prevent neck strain, keeping elbows at 90-degree angles, and choosing a chair with lower back support. Reducing physical discomfort helps maintain focus for longer periods.',
          simplified: '🪑 Bad posture drains your focus. If you are hunching over a low laptop screen, neck pain will quickly distract you. Setting your monitor to eye level and using back support keeps your body comfortable and your mind focused.',
          visualUrl: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'How does ergonomic alignment improve study concentration?',
          options: [
            'It increases the system memory capacity',
            'It reduces physical discomfort and fatigue, preventing posture-related distractions',
            'It decreases reading speeds',
            'It removes the need for studying breaks'
          ],
          answerIndex: 1,
          hint: '💡 When your body is comfortable and free of strain, you can focus fully on the material.'
        }
      },
      {
        title: 'Lighting Temperature & Circadian Rhythm',
        content: {
          standard: 'Circadian rhythms are physical, mental, and behavioral changes that follow a 24-hour cycle. Light exposure is the primary cue regulating these rhythms. Cool, blue-enriched light (4000K-6500K) suppresses melatonin production, boosting alertness. Warm light (2700K) promotes relaxation, making it ideal for evening study sessions.',
          simplified: '💡 Light tells your body when to be awake. Bright, blue-white daylight boosts focus and alertness. Warm, yellow light tells your body to wind down and prepare for sleep. Using the wrong light at the wrong time can disrupt your focus and sleep.',
          visualUrl: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What type of lighting is best for high-focus morning study sessions?',
          options: [
            'Dim red mood lighting',
            'Cool, blue-enriched daylight (5000K-6500K)',
            'Warm yellow candle light',
            'Strobe flashing lights'
          ],
          answerIndex: 1,
          hint: '💡 Cool blue-white light mimics natural daylight, telling your brain to stay alert and focused.'
        }
      },
      {
        title: 'Digital Minimalism & Workspace De-cluttering',
        content: {
          standard: 'Digital minimalism, a term popularized by Cal Newport, advocates for using technology intentionally and focusing on a small number of carefully selected tools. De-cluttering your study environment—closing unrelated browser tabs and putting your phone out of sight—reduces cognitive distractions and helps prevent focus lapses.',
          simplified: '📱 Putting your phone in another room and closing extra browser tabs removes visual temptations. Fewer distractions make it easier for your brain to stay focused on the task at hand.',
          visualUrl: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80'
        },
        interactiveQuiz: {
          question: 'What is a core benefit of adopting a digitally minimalist study space?',
          options: [
            'It reduces CPU memory usage',
            'It minimizes visual triggers for distraction, helping prevent cognitive switching costs',
            'It increases the volume of notification sound alerts',
            'It replaces all digital screens with paper notes'
          ],
          answerIndex: 1,
          hint: '💡 Every alert or open tab pulls at your attention, draining your focus even if you do not click on it.'
        }
      }
    ]
  }
];

export default coursesData;
