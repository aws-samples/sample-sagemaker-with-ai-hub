# Local Jupyter Notebook Setup for SageMaker Edge Demo

This guide will help you set up a local Python virtual environment with Jupyter Notebook to run the `sagemaker_to_edge_deployment.ipynb` notebook.

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- AWS CLI configured with credentials
- AWS account with SageMaker permissions

## Setup Instructions

### 1. Create Virtual Environment

```bash
# Navigate to your project directory
cd /path/to/your/project

# Create a virtual environment
python3 -m venv venv

# Activate the virtual environment
# On macOS/Linux:
source venv/bin/activate

# On Windows:
# venv\Scripts\activate
```

### 2. Install Required Packages

**Important:** There's a dependency conflict between `sagemaker==2.254.1` and `qai-hub-models`:
- `sagemaker==2.254.1` requires `pandas>=2.3.0`
- `qai-hub-models` requires `pandas<2.3.0`

**Choose ONE of the following options:**

---

**Option A: SageMaker Only (Recommended for initial testing)**

Use this if you want to focus on SageMaker training and deployment first. You can skip the Qualcomm AI Hub sections (Steps 7-9) in the notebook.

```bash
# Install SageMaker dependencies
pip install -r requirements.txt

# Register Jupyter kernel
python -m ipykernel install --user --name=sagemaker-edge --display-name "Python (SageMaker Edge)"
```

---

**Option B: With Qualcomm AI Hub Support (Uses older SageMaker)**

Use this if you need the full workflow including Qualcomm AI Hub compilation. This uses an older SageMaker version (2.200.0) that's compatible with qai-hub-models.

```bash
# Install with Qualcomm AI Hub support
pip install -r requirements-qai.txt

# Register Jupyter kernel
python -m ipykernel install --user --name=sagemaker-edge-qai --display-name "Python (SageMaker Edge + QAI)"
```

**Note:** SageMaker 2.200.0 is from mid-2024 and is stable, but lacks some newer features from 2.254.1.

---

**Option C: Manual installation (Advanced)**

```bash
# Upgrade pip
pip install --upgrade pip

# Install core dependencies
pip install jupyter notebook ipykernel

# Install AWS and SageMaker packages FIRST
pip install boto3 sagemaker==2.254.1

# Install PyTorch and related packages
pip install torch torchvision

# Install data science packages with compatible pandas version
# qai-hub-models requires pandas<2.3, but sagemaker requires >=2.3
# Solution: Install pandas 2.2.x which satisfies qai-hub-models constraint
pip install "pandas>=2.2.0,<2.3.0"

# Install visualization packages
pip install pillow numpy matplotlib scikit-learn seaborn

# Install Qualcomm AI Hub packages LAST (they will use the pandas we just installed)
pip install qai-hub qai-hub-models

# Register the virtual environment as a Jupyter kernel
python -m ipykernel install --user --name=sagemaker-edge --display-name "Python (SageMaker Edge)"
```

**Alternative: Install without qai-hub-models (for SageMaker-only testing)**

If you only want to test the SageMaker training and deployment parts:

```bash
pip install --upgrade pip
pip install jupyter notebook ipykernel boto3 sagemaker==2.254.1 torch torchvision pillow numpy matplotlib scikit-learn seaborn pandas
python -m ipykernel install --user --name=sagemaker-edge --display-name "Python (SageMaker Edge)"
```

Then skip the Qualcomm AI Hub sections (Steps 7-9) in the notebook.

### 3. Configure AWS Credentials

Make sure your AWS credentials are configured:

```bash
# Check if AWS CLI is configured
aws configure list

# If not configured, run:
aws configure
# Enter your:
# - AWS Access Key ID
# - AWS Secret Access Key
# - Default region (e.g., us-west-2)
# - Default output format (json)
```

### 4. Set Up Qualcomm AI Hub API Token

You'll need a Qualcomm AI Hub API token. Get it from: https://app.aihub.qualcomm.com/

**Option A: Store in AWS Secrets Manager (Recommended for production)**
```bash
# Create a secret in AWS Secrets Manager
aws secretsmanager create-secret \
    --name qualcomm-ai-hub-api-key \
    --secret-string '{"api_key":"YOUR_API_TOKEN_HERE"}' \
    --region us-west-2
```

**Option B: Set as environment variable (For local testing)**
```bash
# Add to your shell profile (~/.bashrc, ~/.zshrc, etc.)
export QAI_API_TOKEN="your_api_token_here"

# Or set it temporarily in your current session
export QAI_API_TOKEN="your_api_token_here"
```

### 5. Launch Jupyter Notebook

```bash
# Make sure your virtual environment is activated
source venv/bin/activate

# Launch Jupyter Notebook
jupyter notebook

# Or use Jupyter Lab (more modern interface)
pip install jupyterlab
jupyter lab
```

### 6. Open and Configure the Notebook

1. In the Jupyter interface, navigate to `sagemaker_to_edge_deployment.ipynb`
2. Click on the notebook to open it
3. Select the kernel: **Kernel → Change Kernel → Python (SageMaker Edge)**
4. If using environment variable for API token, modify the authentication cell:

```python
# Replace the get_secret() function with:
import os
api_token = os.environ.get("QAI_API_TOKEN")
if not api_token:
    raise ValueError("QAI_API_TOKEN environment variable not set")
os.environ["QAI_API_TOKEN"] = api_token
```

## Verify Installation

Run this in a notebook cell to verify all packages are installed:

```python
import sys
print(f"Python version: {sys.version}")

# Check core packages
import boto3
import sagemaker
import qai_hub
import torch
import torchvision
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from PIL import Image
from sklearn.metrics import accuracy_score

print("\n✅ All packages imported successfully!")
print(f"SageMaker version: {sagemaker.__version__}")
print(f"PyTorch version: {torch.__version__}")
print(f"Boto3 version: {boto3.__version__}")
```

## Troubleshooting

### Issue: Dependency conflict with pandas
```
ERROR: Cannot install sagemaker==2.254.1 and qai-hub-models because these package versions have conflicting dependencies.
The conflict is caused by:
    sagemaker 2.254.1 depends on pandas>=2.3.0
    qai-hub-models depends on pandas<2.3
```

**Solution 1: Use compatible pandas version**
```bash
# Uninstall conflicting packages
pip uninstall -y pandas qai-hub-models sagemaker

# Install in specific order
pip install sagemaker==2.254.1
pip install "pandas>=2.2.0,<2.3.0"
pip install qai-hub-models
```

**Solution 2: Use older SageMaker version**
```bash
pip uninstall -y sagemaker
pip install sagemaker==2.200.0  # Older version with looser pandas requirement
pip install qai-hub-models
```

**Solution 3: Skip Qualcomm AI Hub (SageMaker only)**
```bash
# Don't install qai-hub-models
pip install sagemaker==2.254.1 pandas
# Skip Steps 7-9 in the notebook
```

### Issue: Kernel not found
```bash
# List available kernels
jupyter kernelspec list

# Reinstall the kernel
python -m ipykernel install --user --name=sagemaker-edge --display-name "Python (SageMaker Edge)"
```

### Issue: AWS credentials not found
```bash
# Verify AWS credentials
aws sts get-caller-identity

# If this fails, reconfigure:
aws configure
```

### Issue: Package import errors
```bash
# Verify you're in the virtual environment
which python
# Should show: /path/to/your/project/venv/bin/python

# Reinstall problematic package
pip install --upgrade --force-reinstall package-name
```

### Issue: PyTorch installation on Mac M1/M2
```bash
# For Apple Silicon Macs, use:
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
```

### Issue: Memory errors during training
The notebook uses SageMaker for training (cloud-based), so local memory shouldn't be an issue. However, for local inference testing:
- Reduce batch size in DataLoaders
- Use CPU instead of GPU if memory constrained
- Process fewer validation samples

## Running on SageMaker Studio

If you prefer to run this notebook on SageMaker Studio (recommended for production):

1. Open SageMaker Studio in AWS Console
2. Upload the notebook file
3. Select kernel: **Python 3 (Data Science)**
4. The AWS credentials and role will be automatically configured
5. You'll still need to configure the Qualcomm AI Hub API token

## Cost Considerations

When running this notebook, you'll incur costs for:
- **SageMaker Training**: ~$3-5 per training job (ml.p3.2xlarge for ~20 minutes)
- **SageMaker Endpoints**: ~$0.27/hour per endpoint (ml.m5.xlarge)
- **S3 Storage**: Minimal (~$0.01 for dataset and models)

**Important**: Always delete endpoints when done to avoid ongoing charges!

```python
# Delete endpoints when finished
predictor.delete_endpoint()
finetuned_predictor.delete_endpoint()
```

## Additional Resources

- [SageMaker Python SDK Documentation](https://sagemaker.readthedocs.io/)
- [Qualcomm AI Hub Documentation](https://app.aihub.qualcomm.com/docs)
- [PyTorch Documentation](https://pytorch.org/docs/)
- [Jupyter Notebook Documentation](https://jupyter-notebook.readthedocs.io/)

## Deactivating the Environment

When you're done working:

```bash
# Deactivate the virtual environment
deactivate
```

## Updating Dependencies

To update packages in the future:

```bash
# Activate environment
source venv/bin/activate

# Update specific package
pip install --upgrade package-name

# Or update all packages (use with caution)
pip list --outdated
pip install --upgrade package-name1 package-name2
```
