# SageMaker Edge Deployment Notebooks

This project contains two Jupyter notebooks for training and deploying ML models from SageMaker to edge devices.

## Notebooks

### 1. `data_preparation.ipynb` - Data Preparation

**Purpose:** Download, prepare, and upload the flowers dataset to S3.

**Run this notebook ONCE to prepare your data.**

**Steps:**
1. Downloads the TensorFlow flowers dataset
2. Splits into train (80%) and validation (20%) sets
3. Uploads to your S3 bucket

**Configuration:**
```python
bucket = 'ml-datasets-seed-42'  # Your S3 bucket
prefix = 'tf_flowers'            # Folder in bucket
```

**Output:**
- Training data: `s3://ml-datasets-seed-42/tf_flowers/train`
- Validation data: `s3://ml-datasets-seed-42/tf_flowers/val`

---

### 2. `sagemaker_to_edge_deployment.ipynb` - Main Training & Deployment

**Purpose:** Fine-tune a model on SageMaker, deploy as endpoint, and prepare for edge deployment.

**Prerequisites:** Run `data_preparation.ipynb` first to prepare the dataset.

**Workflow:**
1. **Setup** - Configure AWS and Qualcomm AI Hub credentials
2. **Configure Dataset** - Set S3 paths to your prepared data
3. **Load Pre-trained Model** - Get MobileNet V2 from SageMaker JumpStart
4. **Test Pre-trained Model** - Baseline performance (optional)
5. **Fine-tune on SageMaker** - Train with flowers dataset
6. **Test Fine-tuned Model** - Compare performance
7. **Compile with Qualcomm AI Hub** - Optimize for edge devices (optional)
8. **Profile & Compare** - Analyze performance

**Configuration:**
```python
# Step 2: Set your S3 paths
train_s3_path = 's3://ml-datasets-seed-42/tf_flowers/train'
val_s3_path = 's3://ml-datasets-seed-42/tf_flowers/val'
```

**Key Features:**
- Uses S3 data directly (no large local downloads needed)
- Optional local sample download for visualization
- Training happens on SageMaker (cloud-based)
- Deploys as SageMaker endpoints for inference

---

## Quick Start

### First Time Setup

1. **Prepare Data:**
   ```bash
   jupyter notebook data_preparation.ipynb
   ```
   - Run all cells
   - Note the S3 paths output at the end

2. **Train & Deploy:**
   ```bash
   jupyter notebook sagemaker_to_edge_deployment.ipynb
   ```
   - Update S3 paths in Step 2
   - Run cells sequentially

### Subsequent Runs

Just run `sagemaker_to_edge_deployment.ipynb` - the data is already in S3!

---

## Data Flow

```
data_preparation.ipynb:
  Download → Split → Upload to S3
  
sagemaker_to_edge_deployment.ipynb:
  S3 Data → SageMaker Training → Model Artifacts → Endpoint → Inference
```

---

## Benefits of This Approach

✅ **Separation of Concerns**
- Data prep is separate from training
- Run data prep once, train many times

✅ **No Large Local Downloads**
- Training uses S3 data directly
- Only downloads small samples for visualization

✅ **Faster Iteration**
- Skip data prep on subsequent runs
- Focus on model training and tuning

✅ **Cloud-Native**
- Data stays in S3
- Training happens on SageMaker
- Scalable and cost-effective

---

## Cost Considerations

**Data Preparation:**
- S3 storage: ~$0.01/month for flowers dataset
- One-time upload cost: negligible

**Training & Deployment:**
- SageMaker Training: ~$3-5 per training job (ml.p3.2xlarge, ~20 min)
- SageMaker Endpoints: ~$0.27/hour per endpoint (ml.m5.xlarge)
- **Remember to delete endpoints when done!**

---

## Troubleshooting

### "S3 path doesn't exist"
- Run `data_preparation.ipynb` first
- Check bucket name and permissions

### "Access Denied" errors
- Ensure your IAM role has S3 and SageMaker permissions
- See `NOTEBOOK_SETUP.md` for required permissions

### "No local data available"
- This is fine! Training uses S3 data directly
- Local data is only for visualization

---

## Files

- `data_preparation.ipynb` - Data prep notebook
- `sagemaker_to_edge_deployment.ipynb` - Main training notebook
- `requirements.txt` - Python dependencies (SageMaker only)
- `requirements-qai.txt` - Python dependencies (with Qualcomm AI Hub)
- `NOTEBOOK_SETUP.md` - Detailed setup instructions
- `README_NOTEBOOKS.md` - This file

---

## Next Steps

After completing both notebooks:
1. You'll have a fine-tuned model deployed as a SageMaker endpoint
2. You can run inference through the endpoint
3. Optionally compile for edge devices using Qualcomm AI Hub
4. Download model artifacts for deployment

**Don't forget to delete endpoints when done to avoid charges!**
