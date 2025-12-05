from ecologits import EcoLogits
import inspect

print("Attributes of EcoLogits class:")
for name, obj in inspect.getmembers(EcoLogits):
    print(name)

print("\nAttributes of EcoLogits instance:")
eco = EcoLogits()
for name, obj in inspect.getmembers(eco):
    print(name)
