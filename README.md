# Qualcomm AI Hub and AWS Demo

This sample demonstrates a cloud-to-edge machine learning workflow using **Amazon SageMaker** and **Qualcomm AI Hub**. It provides a web application for exploring model fine-tuning, device specific otpimization, validation, and inference.

## Overview
With this sample you can:
- Model Selection: Browse and select AI models from Qualcomm AI Hub
- Dataset Discovery: Find and upload datasets for model training
- Hyperparameter Configuration: Define training parameters
- Fine-tuning: Train models with custom datasets
- Compilation: Optimize models for specific edge devices
- Profiling: Analyze model performance characteristics
- Validation: Test model accuracy with validation datasets
- Inference: Run predictions on new data


The application provides a step-by-step interface for managing the full AI model lifecycle — from browsing and selecting models on Qualcomm AI Hub, through fine-tuning with custom datasets, all the way to compiling, validating, and deploying optimized models to edge devices.

## Architecture

This sample maps the workflow across these services:
- **Amazon S3** stores datasets and model artifacts
- **Amazon SageMaker** handles training and fine-tuning
- **Qualcomm AI Hub** handles device-specific compilation, profiling, and validation
- **AWS IoT Greengrass** can be used in production architectures for edge software deployment management

## Project Structure

```
qc-edge-hub/
├── src/
│   ├── components/     # Reusable UI components
│   ├── contexts/       # React context providers
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Page components
│   ├── services/       # API and business logic
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   └── test/           # Test utilities and setup
├── public/             # Static assets
├── dist/               # Production build output
└── package.json        # Project dependencies and scripts
```

## Prerequisites

### AWS Infrastructure

Before running this sample you need:

- An **AWS account** with access to the following services:
  - Amazon SageMaker
  - Amazon S3
  - AWS Secrets Manager (for storing the Qualcomm AI Hub API token)

- An **S3 bucket** for storing training data and model artifacts

- An **IAM role** for SageMaker with permissions to access S3, SageMaker, Secrets Manager, ECR, and CloudWatch Logs

### Required IAM Policy for Users

The IAM user or role running this sample needs the following least-privilege policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3DataAccess",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::your-bucket-name",
        "arn:aws:s3:::your-bucket-name/*"
      ]
    },
    {
      "Sid": "SageMakerAccess",
      "Effect": "Allow",
      "Action": [
        "sagemaker:CreateTrainingJob",
        "sagemaker:DescribeTrainingJob",
        "sagemaker:StopTrainingJob",
        "sagemaker:CreateModel",
        "sagemaker:DescribeModel",
        "sagemaker:DeleteModel",
        "sagemaker:CreateEndpointConfig",
        "sagemaker:DescribeEndpointConfig",
        "sagemaker:DeleteEndpointConfig",
        "sagemaker:CreateEndpoint",
        "sagemaker:DescribeEndpoint",
        "sagemaker:DeleteEndpoint",
        "sagemaker:InvokeEndpoint",
        "sagemaker:ListEndpoints",
        "sagemaker:ListTrainingJobs"
      ],
      "Resource": "*"
    },
    {
      "Sid": "SecretsManagerReadOnly",
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue"
      ],
      "Resource": "arn:aws:secretsmanager:*:*:secret:qualcomm-ai-hub-api-key*"
    },
    {
      "Sid": "IAMPassRoleToSageMaker",
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::<ACCOUNT_ID>:role/your-sagemaker-execution-role",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": "sagemaker.amazonaws.com"
        }
      }
    },
    {
      "Sid": "CloudWatchLogsReadOnly",
      "Effect": "Allow",
      "Action": [
        "logs:GetLogEvents",
        "logs:DescribeLogStreams",
        "logs:DescribeLogGroups"
      ],
      "Resource": "arn:aws:logs:*:*:log-group:/aws/sagemaker/*"
    }
  ]
}
```

> Replace `your-bucket-name`, `<ACCOUNT_ID>`, and `your-sagemaker-execution-role` with your actual values.

For local development of the web app only, Node.js and npm are sufficient.

## Getting Started

> **Note:** This sample is provided for informational and educational purposes only. It demonstrates one possible implementation of a cloud-to-edge ML workflow using Amazon SageMaker and Qualcomm AI Hub. This code has not been hardened for production use and should be thoroughly reviewed, tested, and adapted before deploying in a production environment.


## Code Quality

### Linting

Check code for linting errors:

```bash
npm run lint
```

### Formatting

Format code with Prettier:

```bash
# Check formatting
npm run format:check

# Auto-fix formatting
npm run format
```

## Deployment

### Deploy with CloudFront + S3 (Recommended)

This is the recommended approach. The S3 bucket stays **private** — only CloudFront can access it via Origin Access Control (OAC). HTTPS is included with no domain registration needed.

#### Step 1: Build the Application

```bash
npm run build
```

#### Step 2: Create a Private S3 Bucket

```bash
# Create bucket (replace with your bucket name and region)
aws s3api create-bucket \
  --bucket your-bucket-name \
  --region us-east-1

# Block all public access (bucket stays private)
aws s3api put-public-access-block \
  --bucket your-bucket-name \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"
```

#### Step 3: Upload Files to S3

```bash
aws s3 sync dist/ s3://your-bucket-name \
  --delete \
  --cache-control "public, max-age=31536000" \
  --exclude "index.html"

aws s3 cp dist/index.html s3://your-bucket-name/index.html \
  --cache-control "no-cache"
```

#### Step 4: Create CloudFront Distribution with OAC

1. Go to **CloudFront** in AWS Console and click **Create Distribution**
2. **Origin Domain**: Select your S3 bucket (use the bucket name, not the website endpoint)
3. **Origin Access**: Select **Origin Access Control (OAC)** → Create new OAC with default settings
4. **Viewer Protocol Policy**: Redirect HTTP to HTTPS
5. **Compress Objects**: Yes
6. **Default Root Object**: `index.html`
7. Click **Create Distribution**
8. CloudFront will prompt you to **copy and apply the bucket policy** — do this to grant CloudFront access to the private bucket

#### Step 5: Add Error Page for SPA Routing

1. Click your distribution ID → **Error Pages** tab
2. Click **Create Custom Error Response**
3. **HTTP Error Code**: 404, **Response Page Path**: `/index.html`, **HTTP Response Code**: 200

#### Step 6: Access Your Site

Wait 15-20 minutes for deployment, then your site is live at:
```
https://d1234567890.cloudfront.net
```

#### Deploy Updates

```bash
npm run build
aws s3 sync dist/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```



## Environment Variables

Create a `.env` file in the `qc-edge-hub` directory for environment-specific configuration:

```env
# API endpoints (if needed)
VITE_API_BASE_URL=https://api.example.com

# Feature flags
VITE_ENABLE_ANALYTICS=false
```

## Cleanup

To avoid ongoing AWS charges, delete the following resources when you're done:

**SageMaker Endpoints** (most important — these incur hourly costs while running):
```bash
aws sagemaker delete-endpoint --endpoint-name YOUR_PRETRAINED_ENDPOINT_NAME
aws sagemaker delete-endpoint --endpoint-name YOUR_FINETUNED_ENDPOINT_NAME
```

**SageMaker Endpoint Configs and Models:**
```bash
aws sagemaker delete-endpoint-config --endpoint-config-name YOUR_ENDPOINT_CONFIG_NAME
aws sagemaker delete-model --model-name YOUR_MODEL_NAME
```

**S3 Data** (if no longer needed):
```bash
aws s3 rm s3://your-bucket-name/your-prefix/ --recursive
```

**Secrets Manager:**
```bash
aws secretsmanager delete-secret --secret-id qualcomm-ai-hub-api-key --force-delete-without-recovery
```

The notebooks also include a cleanup cell at the end that automates this.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This library is licensed under the MIT-0 License. See the LICENSE file.

## Disclaimer

This sample is provided for informational and educational purposes only. It is intended to demonstrate one possible implementation of a cloud-to-edge ML workflow using Amazon SageMaker and Qualcomm AI Hub. This code has not been hardened for production use and should be thoroughly reviewed, tested, and adapted before use in a production environment.

## Support

For questions or issues, please open an issue in the repository.

---

**Powered by Qualcomm AI Hub and AWS**