"""Merge two primary-key-ordered cursors using constant auxiliary space."""


def differences(source, projection):
    result = dict(
        missing=0, extra=0, incorrect=0, sourceCount=0, projectionCount=0, sourceMinutes=0, projectionMinutes=0
    )
    left, right = next(source, None), next(projection, None)
    while left is not None or right is not None:
        take_left = right is None or (left is not None and left["_id"] <= right["_id"])
        take_right = left is None or (right is not None and right["_id"] <= left["_id"])
        if take_left and take_right:
            result["incorrect"] += int(left != right)
        elif take_left:
            result["missing"] += 1
        else:
            result["extra"] += 1
        if take_left:
            result["sourceMinutes"] += left["duration_minutes"]
            result["sourceCount"] += 1
            left = next(source, None)
        if take_right:
            result["projectionMinutes"] += right["duration_minutes"]
            result["projectionCount"] += 1
            right = next(projection, None)
    return result
