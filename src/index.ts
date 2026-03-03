import { RAGEngine } from './rag/engine.js';
import { validateConfig } from './config/index.js';
import readline from 'readline';

// Validate configuration
try {
  validateConfig();
} catch (error: any) {
  console.error('❌ Configuration error:', error.message);
  console.error('\nPlease create a .env file with the required configuration.');
  console.error('See .env.example for reference.');
  process.exit(1);
}

// CLI interface for testing
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log('🚀 PageIndex RAG Application\n');
  console.log('Initializing...\n');

  const ragEngine = new RAGEngine();
  await ragEngine.initialize();

  let knowledgeBaseId = '';

  console.log('\n✅ Ready!\n');
  console.log('Commands:');
  console.log('  upload <file_path>  - Upload and index a file');
  console.log('  query <question>    - Ask a question about the uploaded file');
  console.log('  list                - List all knowledge bases');
  console.log('  exit                - Exit the application\n');

  while (true) {
    const input = await question('> ');
    const [command, ...args] = input.trim().split(' ');

    try {
      switch (command) {
        case 'upload': {
          const filePath = args.join(' ');
          if (!filePath) {
            console.log('❌ Please provide a file path');
            break;
          }

          console.log(`\n📤 Uploading: ${filePath}...`);
          const result = await ragEngine.uploadAndIndex(filePath, filePath.split(/[/\\]/).pop() || 'file');

          if (result.success) {
            knowledgeBaseId = result.knowledgeBaseId;
            console.log(`✅ ${result.message}`);
            console.log(`📚 Knowledge Base ID: ${knowledgeBaseId}\n`);
          } else {
            console.log(`❌ ${result.message}\n`);
          }
          break;
        }

        case 'query': {
          const questionText = args.join(' ');
          if (!questionText) {
            console.log('❌ Please provide a question');
            break;
          }

          if (!knowledgeBaseId) {
            console.log('❌ Please upload a file first using: upload <file_path>');
            break;
          }

          console.log(`\n💭 Asking: "${questionText}"\n`);
          const response = await ragEngine.query(knowledgeBaseId, questionText);

          console.log('📖 Answer:');
          console.log(response.answer);
          console.log(`\n📚 Sources: ${response.sources.length} relevant passages found\n`);
          break;
        }

        case 'list': {
          console.log('\n📋 Knowledge Bases:');
          const kbs = await ragEngine.listKnowledgeBases();
          if (kbs.length === 0) {
            console.log('  No knowledge bases found\n');
          } else {
            kbs.forEach((kb: any, i: number) => {
              console.log(`  ${i + 1}. ${kb.name || kb.id}`);
            });
            console.log();
          }
          break;
        }

        case 'delete': {
          const docName = args.join(' ');
          if (!docName) {
            if (!knowledgeBaseId) {
              console.log('❌ Please provide a document name or upload a file first');
              break;
            }
            // Delete current knowledge base
            console.log(`\n🗑️ Deleting current document: ${knowledgeBaseId}...`);
            await ragEngine.deleteKnowledgeBase(knowledgeBaseId);
            console.log('✅ Document deleted successfully\n');
            knowledgeBaseId = '';
          } else {
            // Delete specified document
            console.log(`\n🗑️ Deleting document: ${docName}...`);
            await ragEngine.deleteKnowledgeBase(docName);
            console.log('✅ Document deleted successfully\n');
            if (knowledgeBaseId === docName) {
              knowledgeBaseId = '';
            }
          }
          break;
        }

        case 'clear': {
          // Clear current knowledge base
          if (!knowledgeBaseId) {
            console.log('❌ No document loaded. Upload a file first using: upload <file_path>');
            break;
          }
          console.log(`\n🗑️ Clearing current document: ${knowledgeBaseId}...`);
          await ragEngine.deleteKnowledgeBase(knowledgeBaseId);
          console.log('✅ Document cleared successfully\n');
          knowledgeBaseId = '';
          break;
        }

        case 'help': {
          console.log('\n📚 Available Commands:');
          console.log('  upload <file_path>  - Upload and index a file');
          console.log('  query <question>    - Ask a question about the uploaded file');
          console.log('  list                - List all knowledge bases');
          console.log('  delete [doc_name]   - Delete a document (current if no name provided)');
          console.log('  clear               - Clear/delete current document');
          console.log('  help                - Show this help message');
          console.log('  exit                - Exit the application\n');
          break;
        }

        case 'exit': {
          console.log('\n👋 Goodbye!');
          await ragEngine.cleanup();
          rl.close();
          process.exit(0);
        }

        default:
          console.log('❌ Unknown command. Available: upload, query, list, delete, clear, help, exit\n');
      }
    } catch (error: any) {
      console.error(`\n❌ Error: ${error.message}\n`);
    }
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
