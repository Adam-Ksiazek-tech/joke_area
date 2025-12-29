from typing import List, Dict


def get_diax_stats(collection) -> List[Dict]:
    pipeline = [
        {
            "$group": {
                "_id": "$sender.name",
                "count": {"$sum": 1}
            }
        },
        {
            "$project": {
                "_id": 0,
                "sender": "$_id",
                "count": 1
            }
        },
        {
            "$sort": {"count": -1}
        }
    ]

    return list(collection.aggregate(pipeline))
