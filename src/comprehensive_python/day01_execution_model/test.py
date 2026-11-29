import dis

def calculate(a: int, b: int) -> int:
    result = a + b * 2
    return result

dis.dis(calculate)