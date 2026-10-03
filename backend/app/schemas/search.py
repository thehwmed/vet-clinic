from typing import List
from pydantic import BaseModel
from app.schemas.pet import PetResponse
from app.schemas.user import PetOwnerResponse, VeterinarianResponse


class GlobalSearchResult(BaseModel):
    pets: List[PetResponse] = []
    owners: List[PetOwnerResponse] = []
    veterinarians: List[VeterinarianResponse] = []
