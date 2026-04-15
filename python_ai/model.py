import torch
import torch.nn as nn
import torchvision.models as models
import xgboost as xgb
import numpy as np
from typing import Dict, Any

class ArthroVisionModel(nn.Module):
    def __init__(self, num_clinical_features: int = 15):
        super(ArthroVisionModel, self).__init__()
        
        # Image Branch: ResNet50 for feature extraction
        self.image_branch = models.resnet50(pretrained=True)
        num_ftrs = self.image_branch.fc.in_features
        self.image_branch.fc = nn.Identity() # Remove classification head
        
        # Clinical Branch: Process numerical/categorical data
        self.clinical_branch = nn.Sequential(
            nn.Linear(num_clinical_features, 64),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(64, 32)
        )
        
        # Fusion Layer
        self.fusion = nn.Sequential(
            nn.Linear(num_ftrs + 32, 256),
            nn.ReLU(),
            nn.Dropout(0.4),
            nn.Linear(256, 64),
            nn.ReLU()
        )
        
        # Output Heads
        self.progression_head = nn.Sequential(
            nn.Linear(64, 1),
            nn.Sigmoid() # Probability of progression
        )
        
        self.larsen_head = nn.Sequential(
            nn.Linear(64, 1) # Continuous Larsen score prediction
        )

    def forward(self, image: torch.Tensor, clinical_data: torch.Tensor):
        img_features = self.image_branch(image)
        clin_features = self.clinical_branch(clinical_data)
        
        combined = torch.cat((img_features, clin_features), dim=1)
        fused = self.fusion(combined)
        
        progression_prob = self.progression_head(fused)
        larsen_score = self.larsen_head(fused)
        
        return progression_prob, larsen_score

class XGBoostEnsemble:
    def __init__(self):
        self.model = xgb.XGBClassifier(
            objective='binary:logistic',
            n_estimators=500,
            learning_rate=0.05,
            max_depth=6,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42
        )
        
    def train(self, X_train: np.ndarray, y_train: np.ndarray):
        self.model.fit(X_train, y_train)
        
    def predict(self, X_test: np.ndarray):
        return self.model.predict_proba(X_test)[:, 1]

def build_ensemble(image, clinical_data, cnn_model, xgb_model):
    # Extract features from CNN
    with torch.no_grad():
        img_features = cnn_model.image_branch(image)
        clin_features = cnn_model.clinical_branch(clinical_data)
        combined = torch.cat((img_features, clin_features), dim=1).numpy()
        
    # Use XGBoost on combined features for final prediction
    progression_prob = xgb_model.predict(combined)
    return progression_prob
