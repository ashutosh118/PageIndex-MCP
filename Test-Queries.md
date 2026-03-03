# Test Queries for PageIndex RAG Performance

This file contains various types of questions to test the PageIndex framework's capabilities with the AI & ML document.

## 1. Simple Factual Questions (Direct Retrieval)

**Q1:** What is Artificial Intelligence?

**Q2:** When was the Turing Test proposed?

**Q3:** What are the three main types of machine learning?

**Q4:** What does CNN stand for?

**Q5:** What is the main difference between Narrow AI and General AI?

---

## 2. Complex Multi-Part Questions (Multiple Context Windows)

**Q6:** Compare and contrast supervised learning and unsupervised learning. What are the key differences and what are typical use cases for each?

**Q7:** How do Convolutional Neural Networks differ from Recurrent Neural Networks, and what are the specific applications where each architecture excels?

**Q8:** Explain the relationship between machine learning, deep learning, and neural networks. How do they build upon each other?

**Q9:** What are the main ethical concerns surrounding AI, and what solutions or approaches are being developed to address them?

---

## 3. Specific Detail Questions (Precision Testing)

**Q10:** What algorithms are mentioned as examples of supervised learning methods?

**Q11:** Which AI system defeated the world champion in Go, and what game did AlphaZero master?

**Q12:** What metrics are used to evaluate classification problems in machine learning?

**Q13:** What are the specific architectures mentioned for object detection in computer vision?

**Q14:** What does BERT stand for and what technique does it use for learning?

---

## 4. Conceptual Understanding Questions (Deep Comprehension)

**Q15:** Why is the vanishing gradient problem significant in neural networks, and how do LSTM networks address this issue?

**Q16:** Explain why deep learning has been successful in computer vision. What makes hierarchical learning powerful?

**Q17:** How does reinforcement learning differ fundamentally from supervised and unsupervised learning?

**Q18:** What makes transformer architecture revolutionary compared to previous NLP approaches?

---

## 5. Cross-Chapter Questions (Testing Multi-Section Retrieval)

**Q19:** The document mentions several breakthrough moments in AI history. List the major breakthroughs mentioned across different chapters, including AlexNet, AlphaGo, and transformers.

**Q20:** How is AI being applied in healthcare according to the document? Provide examples from multiple chapters if available.

**Q21:** What computational hardware is mentioned throughout the document for training AI models, and why is it important?

**Q22:** Identify all the specific AI applications mentioned across different domains like finance, transportation, and entertainment.

---

## 6. Synthesis and Summary Questions (Testing Reasoning)

**Q23:** Based on the document, what are the most significant challenges facing AI development today?

**Q24:** Summarize the evolution of Natural Language Processing from traditional approaches to modern large language models.

**Q25:** What are the key requirements for building a successful machine learning model according to the workflow described?

**Q26:** How has the field of AI evolved from its inception in the 1950s to the present day?

---

## 7. Comparison and Contrast Questions

**Q27:** Compare Word2Vec embeddings with transformer-based contextual representations. What advancement do transformers provide?

**Q28:** What's the difference between semantic segmentation and instance segmentation in computer vision?

**Q29:** Compare model-based and model-free reinforcement learning approaches. What are the trade-offs?

**Q30:** How do GANs differ from diffusion models in image generation?

---

## 8. Application-Focused Questions

**Q31:** What real-world applications of reinforcement learning are mentioned in the document?

**Q32:** How can AI be used in fraud detection and financial services?

**Q33:** What are the applications of computer vision mentioned for autonomous vehicles?

**Q34:** What NLP applications are described, and how do they benefit users?

---

## 9. Technical Deep-Dive Questions

**Q35:** Explain the process of backpropagation and its role in training neural networks.

**Q36:** What is overfitting and underfitting, and what techniques are used to address these problems?

**Q37:** How do attention mechanisms work in transformer architectures?

**Q38:** Describe the machine learning workflow from data collection to deployment.

---

## 10. Future and Trend Questions

**Q39:** What is Artificial General Intelligence (AGI), and why does it remain elusive?

**Q40:** What role will edge AI and on-device intelligence play in the future?

**Q41:** How might quantum computing impact AI development?

**Q42:** What is neuromorphic computing, and what advantages could it offer?

---

## 11. Ethics and Society Questions

**Q43:** What types of bias can appear in AI systems, and how can they be addressed?

**Q44:** Why are transparency and explainability important in AI systems?

**Q45:** What privacy-preserving techniques are mentioned for AI development?

**Q46:** How might AI impact employment, and what should be done to address this?

---

## 12. Definition and Terminology Questions

**Q47:** What is the difference between precision and recall in classification metrics?

**Q48:** Define what a "policy" means in the context of reinforcement learning.

**Q49:** What are word embeddings, and why were they revolutionary for NLP?

**Q50:** Explain what semantic similarity means in the context of word embeddings.

---

## 13. Challenging Inference Questions (High-Level Reasoning)

**Q51:** Based on the document's discussion of AI progress and challenges, what would you say are the prerequisites for achieving human-level artificial general intelligence?

**Q52:** The document discusses multiple AI subfields. Which areas seem most mature and which are still in early stages based on the information provided?

**Q53:** How do the ethical concerns mentioned in Chapter 7 relate to the technical capabilities described in other chapters?

**Q54:** What patterns can you identify in how different AI techniques (ML, DL, NLP, CV, RL) have evolved over time?

---

## 14. Negation and Absence Questions (Testing Careful Reading)

**Q55:** Does the document mention anything about AI in agriculture or farming?

**Q56:** Is quantum computing currently providing practical advantages for AI applications according to the document?

**Q57:** Does the document discuss brain-computer interfaces?

**Q58:** Are there any specific programming languages mentioned for AI development?

---

## 15. Numerical and Quantitative Questions

**Q59:** What year did AlexNet achieve its breakthrough in the ImageNet challenge?

**Q60:** How many types of machine learning are identified in the document?

---

## Performance Testing Notes:

### Expected Strengths (PageIndex should excel at):
- **Hierarchical Navigation**: Questions that require understanding document structure
- **Multi-section Retrieval**: Questions spanning multiple chapters
- **Reasoning-based Retrieval**: Questions requiring understanding of relationships between concepts
- **Context Preservation**: Questions needing full context, not just keyword matching

### Challenging Scenarios:
- **Absent Information**: Questions about topics not in the document
- **Fine-grained Details**: Specific numbers, dates, or technical specifications
- **Implicit Information**: Facts that require inference rather than direct statements

### Metrics to Track:
1. **Accuracy**: Are the answers factually correct?
2. **Completeness**: Does it retrieve all relevant information?
3. **Relevance**: Is the retrieved context actually helpful?
4. **Speed**: How long does retrieval + generation take?
5. **Hallucination Rate**: Does the LLM make up facts not in the document?

---

## Quick Test Script

You can test these queries by running:

```bash
# CLI Mode
npm run dev
> upload sample_long_document.pdf
> query What is Artificial Intelligence?

# Web Interface
npm run server
# Then upload the PDF and ask questions via the UI
```

---

## Recommended Testing Order:

1. Start with **Simple Factual Questions (Q1-Q5)** to verify basic functionality
2. Test **Specific Detail Questions (Q10-Q14)** to check precision
3. Try **Cross-Chapter Questions (Q19-Q22)** to test multi-section retrieval
4. Challenge with **Complex Multi-Part Questions (Q6-Q9)** 
5. Verify with **Negation Questions (Q55-Q58)** to check for false positives
6. End with **Challenging Inference Questions (Q51-Q54)** for advanced reasoning

---

## Success Criteria:

- **Basic (80%+ on Q1-Q14)**: System can retrieve and answer simple factual questions
- **Intermediate (70%+ on Q15-Q38)**: System handles complex queries and multi-section retrieval
- **Advanced (60%+ on Q39-Q54)**: System demonstrates reasoning and synthesis capabilities
- **Expert (No false positives on Q55-Q58)**: System correctly identifies absent information

---

## PageIndex-Specific Advantages to Look For:

1. **No Chunking Issues**: Answers shouldn't be cut off mid-sentence
2. **Structural Awareness**: Should understand chapter organization
3. **Reasoning Paths**: May show how it navigated the document structure
4. **Complete Context**: Should retrieve entire relevant sections, not just fragments
5. **Relationship Understanding**: Can connect related concepts across chapters

**Happy Testing! 🚀**
