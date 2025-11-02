# DocAI - AI-Powered Document Analysis SaaS

A Next.js application that uses Claude AI to read, analyze, and summarize documents. Users can upload documents and receive AI-generated summaries with subscription-based priority processing.

## Features

### Core Functionality
- Document upload (PDF, Word, TXT formats)
- AI-powered document reading and summarization using Claude
- User authentication and authorization
- Document management dashboard
- Subscription-based priority access

### Subscription Tiers
1. **Free Tier**
   - 5 documents per month
   - Standard processing speed
   - Basic summaries

2. **Pro Tier** ($29/month)
   - 100 documents per month
   - 2x faster priority processing
   - Detailed summaries with insights
   - Priority support

3. **Enterprise Tier** ($99/month)
   - Unlimited documents
   - 4x faster highest priority processing
   - Advanced AI analysis
   - 24/7 support
   - API access

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **AI**: Anthropic Claude API (claude-3-5-sonnet-20241022)
- **Authentication**: JWT-based auth
- **Document Parsing**:
  - PDF: pdf-parse
  - Word: mammoth
  - Text: native support

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Anthropic API key

### Installation

1. Clone the repository
```bash
cd document-ai
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```env
ANTHROPIC_API_KEY=your-api-key-here
NEXTAUTH_SECRET=your-secret-key-here
```

4. Set up the database
```bash
npm run db:push
```

5. Run the development server
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
document-ai/
├── app/
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   ├── documents/     # Document management endpoints
│   │   └── subscriptions/ # Subscription management
│   ├── dashboard/         # User dashboard
│   ├── login/            # Login page
│   ├── signup/           # Signup page
│   ├── subscriptions/    # Subscription plans page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Landing page
│   └── globals.css       # Global styles
├── lib/
│   ├── auth.ts           # Authentication utilities
│   ├── claude.ts         # Claude AI integration
│   ├── db.ts             # Database client
│   └── document-parser.ts # Document parsing utilities
├── prisma/
│   └── schema.prisma     # Database schema
└── components/           # Reusable components
```

## API Routes

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login to account

### Documents
- `GET /api/documents` - List all user documents
- `POST /api/documents/upload` - Upload new document
- `GET /api/documents/[id]` - Get document details
- `POST /api/documents/[id]/summarize` - Generate AI summary
- `DELETE /api/documents/[id]` - Delete document

### Subscriptions
- `GET /api/subscriptions` - Get current subscription
- `POST /api/subscriptions` - Update subscription tier

## Database Schema

### User
- id, email, password, name
- One-to-one relationship with Subscription
- One-to-many relationship with Documents

### Subscription
- tier (free, pro, enterprise)
- status (active, cancelled, expired)
- Linked to User

### Document
- title, originalName, fileType, fileSize
- content (extracted text)
- summary (AI-generated)
- status (pending, processing, completed, failed)
- priority (based on subscription tier)

## Priority Processing System

Documents are processed with priority based on subscription tier:
- **Free**: Priority 0 (standard queue)
- **Pro**: Priority 1 (2x faster)
- **Enterprise**: Priority 2 (4x faster)

Higher priority documents are processed first, ensuring premium users get faster service.

## Claude AI Integration

The application uses Claude 3.5 Sonnet for document analysis:
- Comprehensive document summarization
- Key points extraction
- Intelligent content analysis
- Context-aware summaries

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Protected API routes
- User data isolation
- Secure file handling

## Development

### Run Database Studio
```bash
npm run db:studio
```

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

## Environment Variables

Required environment variables:

```env
# Database
DATABASE_URL="file:./dev.db"

# Anthropic API
ANTHROPIC_API_KEY="your-api-key"

# Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Settings
MAX_FILE_SIZE=10485760  # 10MB in bytes
```

## Deployment

This application can be deployed to:
- Vercel (recommended for Next.js)
- Railway
- Render
- Any Node.js hosting platform

Note: For production, use PostgreSQL or MySQL instead of SQLite.

## Troubleshooting

### Prisma Client Issues
If you encounter Prisma client errors, regenerate the client:
```bash
npx prisma generate
```

### File Upload Errors
Check that:
- File size is under 10MB
- File format is supported (PDF, DOC, DOCX, TXT)
- ANTHROPIC_API_KEY is set correctly

### Authentication Issues
- Clear localStorage in browser
- Check JWT secret is set in .env
- Verify token expiration settings

## Future Enhancements

- Batch document processing
- Export summaries as PDF
- Document search and filtering
- API access for Enterprise tier
- Custom summary templates
- OCR support for scanned documents
- Multi-language support

## License

MIT

## Support

For support, email support@docai.example.com or visit our help center.
