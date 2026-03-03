import { RAGEngine } from './rag/engine.js';
import { validateConfig } from './config/index.js';
import fs from 'fs/promises';

// Validate configuration
try {
  validateConfig();
} catch (error: any) {
  console.error('❌ Configuration error:', error.message);
  process.exit(1);
}

// Test queries organized by difficulty
const testQueries = {
  simple: [
    "What is Artificial Intelligence?",
    "When was the Turing Test proposed?",
    "What are the three main types of machine learning?",
    "What does CNN stand for?",
    "What is the main difference between Narrow AI and General AI?"
  ],
  
  complex: [
    "Compare and contrast supervised learning and unsupervised learning. What are the key differences and what are typical use cases for each?",
    "How do Convolutional Neural Networks differ from Recurrent Neural Networks?",
    "What are the main ethical concerns surrounding AI, and what solutions are being developed to address them?"
  ],
  
  multiSection: [
    "List the major AI breakthroughs mentioned across different chapters.",
    "How is AI being applied in healthcare according to the document?",
    "What computational hardware is mentioned for training AI models?"
  ],
  
  detailed: [
    "What algorithms are mentioned as examples of supervised learning methods?",
    "Which AI system defeated the world champion in Go?",
    "What metrics are used to evaluate classification problems?"
  ],
  
  reasoning: [
    "Why is the vanishing gradient problem significant in neural networks?",
    "Explain why deep learning has been successful in computer vision.",
    "How does reinforcement learning differ fundamentally from supervised learning?"
  ],
  
  negation: [
    "Does the document mention anything about AI in agriculture?",
    "Is quantum computing currently providing practical advantages for AI?",
    "Does the document discuss brain-computer interfaces?"
  ]
};

interface TestResult {
  query: string;
  answer: string;
  sources: number;
  executionTime: number;
  success: boolean;
  error?: string;
}

async function runTest(
  ragEngine: RAGEngine,
  knowledgeBaseId: string,
  query: string
): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    const response = await ragEngine.query(knowledgeBaseId, query);
    const executionTime = Date.now() - startTime;
    
    return {
      query,
      answer: response.answer,
      sources: response.sources.length,
      executionTime,
      success: true
    };
  } catch (error: any) {
    const executionTime = Date.now() - startTime;
    return {
      query,
      answer: '',
      sources: 0,
      executionTime,
      success: false,
      error: error.message
    };
  }
}

async function runTestSuite() {
  console.log('🚀 PageIndex RAG Test Suite\n');
  console.log('=' .repeat(80));
  
  const ragEngine = new RAGEngine();
  await ragEngine.initialize();
  
  // Check if PDF exists
  const pdfPath = './sample_long_document.pdf';
  try {
    await fs.access(pdfPath);
  } catch {
    console.error('❌ sample_long_document.pdf not found. Please run generate_pdf.py first.');
    process.exit(1);
  }
  
  // Upload and index the PDF
  console.log('📤 Uploading and indexing PDF...');
  const uploadResult = await ragEngine.uploadAndIndex(pdfPath, 'sample_long_document.pdf');
  
  if (!uploadResult.success) {
    console.error('❌ Failed to upload PDF:', uploadResult.message);
    process.exit(1);
  }
  
  console.log('✅ PDF indexed successfully');
  console.log(`📚 Knowledge Base ID: ${uploadResult.knowledgeBaseId}\n`);
  console.log('=' .repeat(80));
  
  const knowledgeBaseId = uploadResult.knowledgeBaseId;
  const allResults: { [key: string]: TestResult[] } = {};
  
  // Run tests for each category
  for (const [category, queries] of Object.entries(testQueries)) {
    console.log(`\n📋 Testing Category: ${category.toUpperCase()}`);
    console.log('-'.repeat(80));
    
    const results: TestResult[] = [];
    
    for (let i = 0; i < queries.length; i++) {
      const query = queries[i];
      console.log(`\n[${i + 1}/${queries.length}] ${query}`);
      
      const result = await runTest(ragEngine, knowledgeBaseId, query);
      results.push(result);
      
      if (result.success) {
        console.log(`✅ Success (${result.executionTime}ms, ${result.sources} sources)`);
        console.log(`📝 Answer: ${result.answer.substring(0, 150)}...`);
      } else {
        console.log(`❌ Failed: ${result.error}`);
      }
    }
    
    allResults[category] = results;
  }
  
  // Generate summary report
  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST SUMMARY REPORT');
  console.log('='.repeat(80));
  
  let totalTests = 0;
  let totalSuccess = 0;
  let totalTime = 0;
  
  for (const [category, results] of Object.entries(allResults)) {
    const successCount = results.filter(r => r.success).length;
    const avgTime = results.reduce((sum, r) => sum + r.executionTime, 0) / results.length;
    const avgSources = results.reduce((sum, r) => sum + r.sources, 0) / results.length;
    
    totalTests += results.length;
    totalSuccess += successCount;
    totalTime += results.reduce((sum, r) => sum + r.executionTime, 0);
    
    console.log(`\n${category.toUpperCase()}:`);
    console.log(`  Success Rate: ${successCount}/${results.length} (${((successCount/results.length)*100).toFixed(1)}%)`);
    console.log(`  Avg Time: ${avgTime.toFixed(0)}ms`);
    console.log(`  Avg Sources: ${avgSources.toFixed(1)}`);
  }
  
  console.log('\n' + '-'.repeat(80));
  console.log('OVERALL PERFORMANCE:');
  console.log(`  Total Tests: ${totalTests}`);
  console.log(`  Success Rate: ${totalSuccess}/${totalTests} (${((totalSuccess/totalTests)*100).toFixed(1)}%)`);
  console.log(`  Avg Time per Query: ${(totalTime/totalTests).toFixed(0)}ms`);
  console.log(`  Total Time: ${(totalTime/1000).toFixed(1)}s`);
  console.log('='.repeat(80));
  
  // Save detailed results to file
  const reportPath = './test_results.json';
  await fs.writeFile(
    reportPath,
    JSON.stringify({
      timestamp: new Date().toISOString(),
      knowledgeBaseId,
      summary: {
        totalTests,
        totalSuccess,
        successRate: (totalSuccess/totalTests)*100,
        avgTimePerQuery: totalTime/totalTests,
        totalTime
      },
      results: allResults
    }, null, 2)
  );
  
  console.log(`\n💾 Detailed results saved to: ${reportPath}`);
  
  // Cleanup
  await ragEngine.cleanup();
}

// Run the test suite
runTestSuite().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
