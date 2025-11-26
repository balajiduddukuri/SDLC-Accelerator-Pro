import { PhaseData, PhaseId } from './types';

export const PROJECT_PRESETS = [
  { id: 'mobile', name: 'Mobile App', methodology: 90, complexity: 3 },
  { id: 'enterprise', name: 'Enterprise', methodology: 50, complexity: 5 },
  { id: 'infra', name: 'Infrastructure', methodology: 20, complexity: 4 },
  { id: 'ecommerce', name: 'E-Commerce', methodology: 85, complexity: 3 },
  { id: 'fintech', name: 'Fintech', methodology: 30, complexity: 5 },
  { id: 'custom', name: 'Custom', methodology: 50, complexity: 3 },
];

export const TRENDING_IDEAS: Record<string, Array<{ title: string, description: string }>> = {
  'Mobile App': [
    { title: 'AI Fitness Coach', description: 'A personal trainer app that uses AI to generate custom workout plans and tracks form via camera.' },
    { title: 'Local Food Rescue', description: 'Connects restaurants with excess food to local shelters and users to reduce waste.' },
    { title: 'AR Interior Design', description: 'Visualize furniture and decor in your space using Augmented Reality before buying.' }
  ],
  'Enterprise': [
    { title: 'Knowledge Graph Portal', description: 'Internal tool that aggregates company documentation and uses AI to answer employee queries.' },
    { title: 'Auto-Onboarding System', description: 'Streamlined HR workflow for new hires, automating access provisioning and training modules.' },
    { title: 'Compliance Dashboard', description: 'Real-time monitoring of regulatory compliance across all business units and software assets.' }
  ],
  'Infrastructure': [
    { title: 'Multi-Cloud Cost Optimizer', description: 'Analyzes usage across AWS/Azure/GCP and automatically recommends cost-saving instances.' },
    { title: 'Serverless Event Bus', description: 'Centralized event backbone for microservices communication with replay capabilities.' },
    { title: 'Edge Computing Grid', description: 'Framework for deploying low-latency compute workloads to edge nodes close to users.' }
  ],
  'E-Commerce': [
    { title: 'Social Shopping Reel', description: 'TikTok-style video feed where users can instantly purchase products featured in clips.' },
    { title: 'Sustainable Marketplace', description: 'Platform exclusively for eco-friendly products with transparent supply chain tracking.' },
    { title: 'Virtual Fitting Room', description: 'AI-powered tool allowing users to upload a photo and try on clothes virtually.' }
  ],
  'Fintech': [
    { title: 'Micro-Investment Bot', description: 'Automatically rounds up purchases and invests the spare change into diversified ETFs.' },
    { title: 'Decentralized Identity Wallet', description: 'Blockchain-based identity verification for secure and passwordless banking access.' },
    { title: 'Freelancer Tax Suite', description: 'Automated tax calculation, saving, and filing tool specifically for gig economy workers.' }
  ],
  'Custom': [
    { title: 'Smart Home Hub', description: 'Centralized dashboard to control IoT devices from different manufacturers in one interface.' },
    { title: 'Telehealth Platform', description: 'Secure video consultation app with integrated prescription management and insurance claims.' },
    { title: 'Supply Chain Blockchain', description: 'Transparent tracking of goods from origin to destination using distributed ledger technology.' }
  ]
};

export const STATIC_PHASE_DATA: Record<PhaseId, PhaseData> = {
  requirements: {
    title: "Requirements",
    icon: "📋",
    description: "Gather, analyze, and document stakeholder needs.",
    prompts: {
      agile: [
        { id: 1, text: "Create a user story template with acceptance criteria for [feature_name]. Include technical considerations for sprint planning.", category: "Agile" },
        { id: 2, text: "Generate a backlog refinement checklist for [project]. Ensure items are sized for 2-week sprints.", category: "Agile" },
        { id: 3, text: "Write a product vision statement for [app/product] that aligns with sprint goals and team capabilities.", category: "Requirements" }
      ],
      waterfall: [
        { id: 4, text: "Create a comprehensive Software Requirements Specification (SRS) for [project] including functional and non-functional requirements.", category: "Waterfall" },
        { id: 5, text: "Document all system requirements, dependencies, and constraints for [system] in phase-gate format.", category: "Waterfall" },
        { id: 6, text: "Generate a requirements traceability matrix (RTM) linking business needs to technical specifications.", category: "Requirements" }
      ]
    },
    checklist: [
      "Gather and document stakeholder requirements",
      "Create user personas and journey maps",
      "Define success criteria and acceptance criteria",
      "Prioritize requirements using MoSCoW method",
      "Document dependencies and constraints",
      "Review and get stakeholder sign-off",
      "Create initial project timeline estimate"
    ],
    template: `# Requirements Document Template

## 1. Executive Summary
[High-level project overview and objectives]

## 2. Functional Requirements
[List specific functional requirements]

## 3. Non-Functional Requirements
[Performance, security, scalability requirements]

## 4. User Stories
[As a [user type], I want [capability], so that [benefit]]

## 5. Acceptance Criteria
[Specific conditions that must be met]`,
    examples: "Example 1: Mobile App Project - Documented 45 user stories with detailed acceptance criteria.\n\nExample 2: Enterprise System - Created SRS with 200+ requirements.",
    metrics: [
      { label: "Requirements Coverage", value: "95%", unit: "of scope" },
      { label: "Stakeholder Sign-off", value: "100%", unit: "alignment" },
      { label: "Estimation Accuracy", value: "±15%", unit: "variance" }
    ],
    codeSnippets: [
      {
        language: "gherkin",
        description: "User Story in Gherkin Syntax",
        code: `Feature: User Login
  As a registered user
  I want to log in to the application
  So that I can access my personal dashboard

  Scenario: Successful login
    Given I am on the login page
    When I enter valid credentials
    Then I should be redirected to the dashboard`
      },
      {
        language: "json",
        description: "JSON Schema for Feature Config",
        code: `{
  "feature": "dark_mode",
  "enabled": true,
  "requirements": {
    "persist_preference": true,
    "auto_detect_os_theme": true
  }
}`
      }
    ],
    quickPrompts: [
        "Generate 5 negative test cases for the login feature.",
        "List key regulatory compliance requirements for a fintech app.",
        "Draft a user persona for a 'Power User' of this system.",
        "Write acceptance criteria for the 'Forgot Password' flow."
    ]
  },
  design: {
    title: "Design",
    icon: "🎨",
    description: "Architect the system and design user interfaces.",
    prompts: {
      agile: [
        { id: 7, text: "Create low-fidelity wireframes for [feature] that can be validated with users in the next sprint review.", category: "Agile" },
        { id: 8, text: "Design a technical spike plan for [architectural_decision]. Include POC deliverables for sprint evaluation.", category: "Agile" },
        { id: 9, text: "Generate UI component library for [app] with variant patterns for rapid prototyping.", category: "Design" }
      ],
      waterfall: [
        { id: 10, text: "Develop comprehensive system architecture diagram including all major components and interactions.", category: "Waterfall" },
        { id: 11, text: "Create detailed UI/UX design specifications with design system documentation.", category: "Waterfall" },
        { id: 12, text: "Document database schema, API contracts, and integration points.", category: "Design" }
      ]
    },
    checklist: [
      "Create system architecture diagrams",
      "Design database schema and data models",
      "Develop wireframes and mockups",
      "Define API contracts and interfaces",
      "Document design system and UI patterns",
      "Conduct design review with stakeholders"
    ],
    template: `# Design Document Template

## 1. Architecture Overview
[High-level system design]

## 2. Components & Modules
[Detailed component breakdown]

## 3. Data Models
[Database schema, entity relationships]

## 4. API Specifications
[Endpoints, request/response formats]`,
    examples: "Example 1: Mobile App - Designed modular architecture supporting 100K concurrent users.\n\nExample 2: Web Platform - Created comprehensive design system.",
    metrics: [
      { label: "Design Review Cycles", value: "2.5", unit: "iterations" },
      { label: "Stakeholder Approval", value: "95%", unit: "consensus" },
      { label: "Reusable Components", value: "60%", unit: "coverage" }
    ],
    codeSnippets: [
      {
        language: "sql",
        description: "Database Schema Example",
        code: `CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);`
      },
      {
        language: "mermaid",
        description: "Mermaid Class Diagram",
        code: `classDiagram
    class User {
        +String username
        +String email
        +login()
        +logout()
    }
    class Session {
        +String token
        +Date expiresAt
        +isValid()
    }
    User "1" --> "*" Session : has`
      }
    ],
    quickPrompts: [
        "Explain the trade-offs between SQL and NoSQL for this feature.",
        "Generate a color palette for a healthcare dashboard.",
        "Create a checklist for mobile responsiveness.",
        "Draft an API definition for the 'Search' endpoint."
    ]
  },
  development: {
    title: "Development",
    icon: "💻",
    description: "Write code, review, and build the solution.",
    prompts: {
      agile: [
        { id: 13, text: "Create a sprint planning template for [project] including story points and goals.", category: "Agile" },
        { id: 14, text: "Write code review guidelines emphasizing rapid feedback loops.", category: "Development" },
        { id: 15, text: "Establish CI/CD pipeline configuration for [project].", category: "Agile" }
      ],
      waterfall: [
        { id: 16, text: "Develop comprehensive coding standards and architecture guidelines.", category: "Waterfall" },
        { id: 17, text: "Create detailed development plan with build/integration milestones.", category: "Development" },
        { id: 18, text: "Write technical specifications for each module.", category: "Waterfall" }
      ]
    },
    checklist: [
      "Set up development environment",
      "Create version control strategy",
      "Establish code standards",
      "Set up CI/CD pipelines",
      "Implement logging and monitoring",
      "Create unit and integration tests"
    ],
    template: `# Development Plan Template

## 1. Environment Setup
[Tools, languages, frameworks]

## 2. Build & Deployment
[Build process, deployment pipeline]

## 3. Code Standards
[Naming conventions, style guide]`,
    examples: "Example 1: SaaS Platform - Delivered 200 features across 8 sprints.\n\nExample 2: Enterprise Software - Maintained 99.9% uptime.",
    metrics: [
      { label: "Code Coverage", value: "92%", unit: "tests" },
      { label: "Sprint Velocity", value: "45", unit: "points" },
      { label: "Bug Escape Rate", value: "2%", unit: "prod" }
    ],
    codeSnippets: [
      {
        language: "javascript",
        description: "React Component Boilerplate",
        code: `import React, { useState, useEffect } from 'react';

export const FeatureComponent = ({ id }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch data logic
  }, [id]);

  if (loading) return <div>Loading...</div>;
  return <div>{/* Render content */}</div>;
};`
      },
      {
        language: "python",
        description: "API Endpoint (FastAPI)",
        code: `from fastapi import FastAPI, HTTPException

app = FastAPI()

@app.get("/items/{item_id}")
async def read_item(item_id: int):
    if item_id == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"item_id": item_id, "name": "Sample Item"}`
      }
    ],
    quickPrompts: [
        "Refactor this function to improve time complexity.",
        "Generate a README.md structure for the repository.",
        "Write a Git commit message template for the team.",
        "Create a script to seed the database with test data."
    ]
  },
  testing: {
    title: "Testing",
    icon: "🧪",
    description: "Validate functionality and performance.",
    prompts: {
      agile: [
        { id: 19, text: "Create test cases for [feature] using acceptance criteria-driven testing.", category: "Agile" },
        { id: 20, text: "Design performance testing plan for [system] validating sprint requirements.", category: "Testing" },
        { id: 21, text: "Set up continuous testing framework for automated regression.", category: "Agile" }
      ],
      waterfall: [
        { id: 22, text: "Develop comprehensive test plan covering unit, integration, and system testing.", category: "Waterfall" },
        { id: 23, text: "Create detailed test cases with step-by-step procedures.", category: "Testing" },
        { id: 24, text: "Generate test data sets and test environment specifications.", category: "Waterfall" }
      ]
    },
    checklist: [
      "Create test strategy and plan",
      "Design test cases",
      "Set up test environments",
      "Execute unit/integration testing",
      "Run system testing",
      "Conduct UAT"
    ],
    template: `# Test Plan Template

## 1. Test Strategy
[Testing approach, scope]

## 2. Test Environment
[Hardware, software, tools]

## 3. Test Cases
[Detailed test case specifications]`,
    examples: "Example 1: Mobile App - Executed 500+ test cases.\n\nExample 2: Financial System - Zero critical defects.",
    metrics: [
      { label: "Test Coverage", value: "98%", unit: "features" },
      { label: "Defect Density", value: "0.8", unit: "/1K LOC" },
      { label: "Pass Rate", value: "99%", unit: "tests" }
    ],
    codeSnippets: [
      {
        language: "javascript",
        description: "Jest Unit Test Example",
        code: `describe('Calculator', () => {
  test('adds 1 + 2 to equal 3', () => {
    expect(sum(1, 2)).toBe(3);
  });

  test('handles negative numbers', () => {
    expect(sum(-1, -2)).toBe(-3);
  });
});`
      },
      {
        language: "python",
        description: "Selenium WebDriver Script",
        code: `from selenium import webdriver

driver = webdriver.Chrome()
driver.get("http://www.example.com")
assert "Example Domain" in driver.title
driver.quit()`
      }
    ],
    quickPrompts: [
        "List 5 critical security test scenarios.",
        "Generate a bug report template.",
        "Write a load testing script scenario.",
        "Draft an email to stakeholders summarizing test results."
    ]
  },
  deployment: {
    title: "Deployment",
    icon: "🚀",
    description: "Release the solution to end users.",
    prompts: {
      agile: [
        { id: 25, text: "Create sprint release plan for [project] including feature flags.", category: "Agile" },
        { id: 26, text: "Set up canary deployment strategy for [service].", category: "Deployment" },
        { id: 27, text: "Design post-release monitoring dashboard.", category: "Agile" }
      ],
      waterfall: [
        { id: 28, text: "Develop comprehensive deployment plan with cutover strategy.", category: "Waterfall" },
        { id: 29, text: "Create detailed release notes and installation guide.", category: "Deployment" },
        { id: 30, text: "Plan data migration and system cutover.", category: "Waterfall" }
      ]
    },
    checklist: [
      "Finalize release notes",
      "Prepare deployment runbooks",
      "Set up monitoring",
      "Brief support teams",
      "Execute deployment",
      "Monitor post-deployment health"
    ],
    template: `# Deployment Plan

## Pre-Deployment
[ ] Code freeze
[ ] Backups

## Deployment
[ ] Execute script
[ ] Smoke tests

## Post-Deployment
[ ] Monitor metrics`,
    examples: "Example 1: SaaS Platform - Zero downtime deployment.\n\nExample 2: Enterprise System - Successful weekend cutover.",
    metrics: [
      { label: "Success Rate", value: "99.8%", unit: "deployments" },
      { label: "Time to Deploy", value: "45", unit: "mins" },
      { label: "Rollback Freq", value: "0.1%", unit: "rate" }
    ],
    codeSnippets: [
      {
        language: "yaml",
        description: "GitHub Actions Workflow",
        code: `name: Production Build
on:
  push:
    branches: [ "main" ]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Use Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '16.x'
    - run: npm ci
    - run: npm run build`
      },
      {
        language: "dockerfile",
        description: "Standard Dockerfile",
        code: `FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
CMD ["node", "server.js"]
EXPOSE 8080`
      }
    ],
    quickPrompts: [
        "Create a rollback procedure checklist.",
        "Draft release notes for version 1.0.0.",
        "List key metrics to monitor immediately after launch.",
        "Write a communication plan for downtime."
    ]
  },
  maintenance: {
    title: "Maintenance",
    icon: "🔧",
    description: "Support, monitor, and improve.",
    prompts: {
      agile: [
        { id: 31, text: "Create continuous improvement backlog for [project].", category: "Maintenance" },
        { id: 32, text: "Establish on-call rotation and incident response procedures.", category: "Agile" },
        { id: 33, text: "Design metrics dashboard tracking system health.", category: "Maintenance" }
      ],
      waterfall: [
        { id: 34, text: "Develop comprehensive support and maintenance plan.", category: "Waterfall" },
        { id: 35, text: "Create change management procedures for updates.", category: "Maintenance" },
        { id: 36, text: "Document knowledge transfer procedures.", category: "Waterfall" }
      ]
    },
    checklist: [
      "Establish monitoring",
      "Create incident response plan",
      "Set up support ticketing",
      "Plan maintenance windows",
      "Track bug fixes",
      "Monitor capacity"
    ],
    template: `# Maintenance Plan

## Support Model
[Support hours, escalation]

## Incident Response
[Detection, resolution]

## Patch Management
[Schedule, testing]`,
    examples: "Example 1: Platform - 99.99% uptime.\n\nExample 2: Service - 150+ improvements annually.",
    metrics: [
      { label: "Uptime", value: "99.95%", unit: "availability" },
      { label: "MTTR", value: "45", unit: "mins" },
      { label: "Satisfaction", value: "4.6", unit: "/5" }
    ],
    codeSnippets: [
      {
        language: "bash",
        description: "Log Rotation Script",
        code: `#!/bin/bash
# Rotate logs larger than 100MB
LOG_FILE="/var/log/app.log"
MAX_SIZE=104857600

if [ -f "$LOG_FILE" ]; then
    SIZE=$(stat -c%s "$LOG_FILE")
    if [ $SIZE -ge $MAX_SIZE ]; then
        mv "$LOG_FILE" "$LOG_FILE.$(date +%Y%m%d%H%M%S)"
        touch "$LOG_FILE"
        echo "Log rotated."
    fi
fi`
      },
      {
        language: "sql",
        description: "Health Check Query",
        code: `SELECT 
  COUNT(*) as active_connections,
  state 
FROM pg_stat_activity 
GROUP BY state;`
      }
    ],
    quickPrompts: [
        "Draft an incident post-mortem template.",
        "Create a checklist for weekly system health checks.",
        "Write a response template for a critical bug report.",
        "List 3 strategies for reducing technical debt."
    ]
  }
};