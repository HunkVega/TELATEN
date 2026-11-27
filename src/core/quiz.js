function cloneQuestion(question) {
  return {
    ...question,
    options: Array.isArray(question?.options)
      ? question.options.map((option) => ({ ...option }))
      : [],
    wrongCount: question?.wrongCount ?? 0,
    correct: question?.correct === true,
    revealed: question?.revealed === true
  };
}

function answerLabel(question) {
  return question.options.find((option) => option.id === question.answerId)?.label
    ?? question.answerId
    ?? 'jawaban terverifikasi dari aset';
}

export function buildQuiz(island) {
  return {
    islandId: island?.id ?? null,
    questions: Array.isArray(island?.quiz) ? island.quiz.map(cloneQuestion) : [],
    feedbackById: {},
    lastFeedback: '',
    lastQuestionId: null,
    lastOptionId: null,
    lastCorrect: null
  };
}

export function gradeQuizAnswer(quiz, questionId, optionId) {
  const source = quiz && Array.isArray(quiz.questions)
    ? quiz
    : buildQuiz(null);
  const questions = source.questions.map(cloneQuestion);
  const feedbackById = { ...(source.feedbackById ?? {}) };
  const index = questions.findIndex((question) => question.id === questionId);

  if (index === -1) {
    return {
      ...source,
      questions,
      feedbackById,
      lastFeedback: 'Pertanyaan tidak ditemukan.',
      lastQuestionId: questionId ?? null,
      lastOptionId: optionId ?? null,
      lastCorrect: false
    };
  }

  const question = questions[index];
  const correct = question.answerId === optionId;
  let feedback;

  if (correct) {
    question.correct = true;
    feedback = `Tepat. ${answerLabel(question)}.`;
  } else {
    question.wrongCount = (question.wrongCount ?? 0) + 1;
    if (question.wrongCount >= 2) {
      question.revealed = true;
      feedback = `Belum tepat. Jawaban terverifikasi dari aset: ${answerLabel(question)}.`;
    } else {
      feedback = 'Belum tepat. Periksa kembali status aset dan coba lagi.';
    }
  }

  feedbackById[question.id] = feedback;
  return {
    ...source,
    questions,
    feedbackById,
    lastFeedback: feedback,
    lastQuestionId: question.id,
    lastOptionId: optionId ?? null,
    lastCorrect: correct
  };
}

export function isQuizPassed(quiz) {
  if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) return false;
  return quiz.questions.every((question) => question.correct === true);
}

export function getQuizFeedback(quiz) {
  return quiz?.lastFeedback ?? '';
}
