type Skill = readonly [topic: string, current: string, target: string];

export const AI_SKILL_GROUPS = [
  {
    id: 'programming', name: 'Programming', targetLabel: 'Required level',
    skills: [
      ['Python', 'High intermediate', 'Advanced'],
      ['JavaScript', 'Intermediate', 'Optional'],
      ['C programming', 'Basic', 'Intermediate'],
      ['Object-oriented programming', 'Intermediate', 'Advanced'],
      ['Data structures and algorithms', 'Intermediate', 'Advanced'],
      ['Git and GitHub', 'Intermediate', 'Advanced'],
      ['SQL', 'Intermediate', 'Basic'],
      ['CUDA programming', 'Not established', 'Intermediate'],
    ] satisfies Skill[],
  },
  {
    id: 'mathematics', name: 'Mathematics', targetLabel: 'Required level',
    skills: [
      ['Linear algebra', 'Intermediate', 'Advanced'],
      ['Calculus', 'Intermediate', 'Advanced'],
      ['Probability', 'Intermediate', 'Advanced'],
      ['Statistics', 'Intermediate', 'Advanced'],
      ['Eigenvalues and eigenvectors', 'Strong', 'Advanced'],
      ['Numerical methods', 'Basic (estimated)', 'Intermediate'],
      ['Mathematical optimization', 'Basic', 'Advanced'],
      ['Information theory', 'Not established', 'Advanced'],
    ] satisfies Skill[],
  },
  {
    id: 'machine-learning', name: 'Machine learning', targetLabel: 'Required level',
    skills: [
      ['Supervised learning', 'Strong', 'Advanced'],
      ['Unsupervised learning', 'Intermediate', 'Intermediate'],
      ['Linear and logistic regression', 'Strong', 'Advanced'],
      ['Decision trees and random forests', 'Intermediate', 'Intermediate'],
      ['SVM and KNN', 'Intermediate', 'Intermediate'],
      ['PCA', 'Intermediate', 'Advanced'],
      ['Model evaluation metrics', 'Intermediate', 'Advanced'],
      ['Reinforcement learning', 'Basic', 'Advanced'],
    ] satisfies Skill[],
  },
  {
    id: 'deep-learning', name: 'Deep learning and transformers', targetLabel: 'Required level',
    skills: [
      ['Artificial neural networks', 'Intermediate', 'Advanced'],
      ['CNNs', 'Intermediate', 'Advanced'],
      ['RNNs', 'Basic', 'Intermediate'],
      ['Backpropagation', 'Intermediate theory', 'Advanced'],
      ['Gradient descent', 'Intermediate', 'Advanced'],
      ['Loss functions', 'Intermediate', 'Advanced'],
      ['Activation functions', 'Intermediate', 'Advanced'],
      ['Transformer architecture', 'Basic', 'Expert'],
      ['Self-attention', 'Basic (estimated)', 'Expert'],
      ['Multi-head attention', 'Not established', 'Advanced'],
      ['Positional encoding', 'Not established', 'Advanced'],
      ['Tokenization', 'Not established', 'Advanced'],
      ['Mixture of Experts (MoE)', 'Not established', 'Advanced'],
      ['LLM pretraining', 'Not established', 'Advanced'],
      ['LLM fine-tuning', 'Not established', 'Advanced'],
      ['Model quantization', 'Not established', 'Advanced'],
      ['AI interpretability', 'Not established', 'Advanced'],
    ] satisfies Skill[],
  },
  {
    id: 'frameworks', name: 'Frameworks and libraries', targetLabel: 'Priority',
    skills: [
      ['NumPy', 'Strong intermediate', 'High'],
      ['Pandas', 'Strong intermediate', 'Medium'],
      ['Scikit-learn', 'Intermediate', 'Medium'],
      ['TensorFlow', 'Basic–intermediate', 'Medium'],
      ['Hugging Face Transformers', 'Basic', 'Very high'],
      ['PyTorch', 'Not established', 'Very high'],
      ['Triton', 'Not established', 'High for optimization'],
      ['DeepSpeed', 'Not established', 'Medium'],
    ] satisfies Skill[],
  },
];

export const AI_SKILL_TOTAL = AI_SKILL_GROUPS.reduce((total, group) => total + group.skills.length, 0);

export const GPT_STAGES = [
  {
    id: 'pytorch',
    title: 'Train a small PyTorch model',
    build: 'Use tensors, batches, a loss function, and an optimizer. Train a simple classifier using a loop you write yourself.',
    check: 'Print the shape at each step. Make one tiny batch’s loss drop, then check that evaluation runs without gradient updates.',
    resource: { name: 'PyTorch · Learn the Basics', url: 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html' },
  },
  {
    id: 'data',
    title: 'Turn text into training examples',
    build: 'Gather text you have permission to use. Split it by document before training. Start with a character tokenizer, then try byte-pair encoding (BPE). Shift the labels one token forward.',
    check: 'Decode a sample back into text and inspect an input and its labels side by side. The validation documents should be absent from the training set.',
    resource: { name: 'Hugging Face · Causal language modeling', url: 'https://huggingface.co/learn/llm-course/en/chapter7/6' },
  },
  {
    id: 'attention',
    title: 'Build masked self-attention',
    build: 'Make query, key, and value vectors. Turn query–key scores into weights, then use the weights to mix values. Mask future tokens before applying softmax.',
    check: 'Change a token on the right. The model’s output at earlier positions should stay the same during evaluation.',
    resource: { name: 'Stanford CS336 · Language Modeling from Scratch', url: 'https://cs336.stanford.edu/' },
  },
  {
    id: 'decoder',
    title: 'Assemble a decoder-only transformer',
    build: 'Combine token and position embeddings, multi-head attention, feed-forward layers, normalization, and residual connections. End with a score for each token in the vocabulary.',
    check: 'Pass a small batch through the model and confirm that scores have shape batch × sequence length × vocabulary size.',
    resource: { name: 'Andrej Karpathy · Build GPT from scratch', url: 'https://www.youtube.com/watch?v=kCc8FmEb1nY' },
  },
  {
    id: 'training',
    title: 'Train, evaluate, and save a checkpoint',
    build: 'Train with next-token cross-entropy. Log training and validation loss separately, save the tokenizer with the model, and record the configuration and seed.',
    check: 'Beat a simple baseline on held-out text. Test that a saved checkpoint reloads and gives the same scores on a fixed prompt.',
    resource: { name: 'Hugging Face · Train and evaluate a model', url: 'https://huggingface.co/learn/llm-course/en/chapter7/6' },
  },
  {
    id: 'generation',
    title: 'Generate text and ship a demo',
    build: 'Feed the prompt to the model, choose the next token, then repeat. Compare greedy decoding with temperature sampling. Wrap it in a small CLI or API.',
    check: 'Save a few fixed prompts and compare outputs. Record latency and memory alongside the model’s limits.',
    resource: { name: 'Hugging Face · Text generation strategies', url: 'https://huggingface.co/docs/transformers/en/generation_strategies' },
  },
];

export const AI_ENGINEERING_PRACTICE = [
  { name: 'Data and experiments', text: 'Version the data split and tokenizer. Write a reproducible training command with a seed and saved configuration.' },
  { name: 'Serving', text: 'Expose a small inference endpoint with a limit on input and output length. Measure latency and which requests fail.' },
  { name: 'Retrieval and RAG', text: 'Index a small collection of documents, retrieve relevant chunks, and test whether answers cite the right passages.' },
  { name: 'Fine-tuning and optimization', text: 'Try an adapter such as LoRA after the base model workflow works. Measure quality, latency, and memory before and after quantization.' },
  { name: 'Interpretability', text: 'Change one piece of input or one part of the model at a time. Record which predictions change and check the result on several examples.' },
];
